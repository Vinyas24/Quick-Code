/**
 * CodeAi — Hugging Face Space API integration
 *
 * Connects to the Gradio 6.x Space at viny45/Qwen-model via its HTTP API.
 *
 * Gradio 6 changes vs Gradio 3/4:
 *   - All API routes are now under /gradio_api  (api_prefix from /config)
 *   - SSE protocol is "sse_v3"
 *   - The public `chat` function is at fn_index 6  (api_name: "chat", dep id 6)
 *
 * The `chat(message, history)` function in app.py yields plain strings,
 * so output.data[0] is still a string — same as before.
 *
 * History is passed as a plain [{role, content}] array so the model has
 * full conversation context.
 */

const SPACE_URL   = 'https://viny45-qwen-model.hf.space';
const API_PREFIX  = '/gradio_api';  // ← Gradio 6 prefix (was empty in Gradio 3)
const CHAT_FN_IDX = 6;              // ← dep id for api_name:"chat"

/**
 * Send a message to the Qwen Space with full conversation history.
 * Streams response tokens via `onChunk(delta: string)`.
 *
 * @param {Array<{role: string, content: string}>} history   - Full prior history
 * @param {string}   userMessage - The new user message
 * @param {function} onChunk     - Called with each streamed text delta
 * @returns {Promise<string>}    - Resolves with the complete response text
 */
export async function sendToQwenCoder(history, userMessage, onChunk) {
  // Keep last 5 exchanges (10 messages) to stay within token budget
  const recentHistory = history.slice(-10);

  // Pass history as plain {role, content} objects — app.py handles both
  // the dict-format and the old [user, bot] tuple format
  const historyForApi = recentHistory.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const sessionHash = Math.random().toString(36).slice(2);

  // ── 1. Submit job ──────────────────────────────────────────────────────────
  const joinRes = await fetch(`${SPACE_URL}${API_PREFIX}/queue/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data: [userMessage, historyForApi],
      fn_index: CHAT_FN_IDX,
      session_hash: sessionHash,
    }),
  });

  if (!joinRes.ok) {
    const text = await joinRes.text();
    throw new Error(`Space queue error (${joinRes.status}): ${text}`);
  }

  const { event_id } = await joinRes.json();

  // ── 2. Stream SSE response ─────────────────────────────────────────────────
  return new Promise((resolve, reject) => {
    const evtSource = new EventSource(
      `${SPACE_URL}${API_PREFIX}/queue/data?session_hash=${sessionHash}`
    );

    let fullText = '';
    let settled  = false;

    const finish = (err) => {
      if (settled) return;
      settled = true;
      evtSource.close();
      if (err) reject(err);
      else resolve(fullText);
    };

    evtSource.addEventListener('message', (e) => {
      try {
        const payload = JSON.parse(e.data);

        // Filter to our event only (Gradio 6 multiplexes on session_hash)
        if (event_id && payload.event_id && payload.event_id !== event_id) return;

        switch (payload.msg) {

          case 'process_generating': {
            // app.py yields a growing string → output.data[0] is the full text so far
            const chunk = payload?.output?.data?.[0];
            if (typeof chunk === 'string') {
              const delta = chunk.slice(fullText.length);
              fullText = chunk;
              if (delta && onChunk) onChunk(delta);
            }
            break;
          }

          case 'process_completed': {
            const final = payload?.output?.data?.[0];
            if (typeof final === 'string') {
              const delta = final.slice(fullText.length);
              fullText = final;
              if (delta && onChunk) onChunk(delta);
            }
            finish(null);
            break;
          }

          case 'queue_full':
            finish(new Error('The model queue is full. Please try again in a moment.'));
            break;

          case 'estimation':
          case 'process_starts':
          case 'heartbeat':
          case 'send_data':
            // Informational — ignore
            break;

          default:
            break;
        }
      } catch {
        // Malformed SSE event — skip
      }
    });

    evtSource.onerror = () => {
      if (!settled) {
        // If we already received content, treat the disconnect as completion
        if (fullText.length > 0) finish(null);
        else finish(new Error('Lost connection to the Space. Please try again.'));
      }
    };

    // 120 s timeout — 32B model is slower than the old 7B
    setTimeout(() => {
      if (!settled) {
        if (fullText.length > 0) finish(null);
        else finish(new Error('Request timed out. The model may be loading — please retry.'));
      }
    }, 120_000);
  });
}
