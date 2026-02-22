/**
 * CodeAi — HuggingFace Gradio API integration
 * Uses @gradio/client to communicate with the Qwen-Coder Space.
 *
 * The Space is a Gradio ChatInterface (sse_v3 protocol).
 * Public API endpoint: "respond" (id: 6)
 *   inputs:  [textbox (string)]  — history is managed internally by Gradio state
 *   outputs: [json, state]
 */

import { Client } from '@gradio/client';

const SPACE_ID = 'v1nyas/Qwen-Coder';

let clientInstance = null;

/**
 * Get or create a persistent Gradio client connection.
 */
async function getClient() {
    if (!clientInstance) {
        clientInstance = await Client.connect(SPACE_ID);
    }
    return clientInstance;
}

/**
 * Send a prompt to the Qwen-Coder HuggingFace Space.
 *
 * @param {string} prompt — the user message
 * @returns {Promise<string>} — the model's response text
 */
export async function sendToQwenCoder(prompt) {
    try {
        const client = await getClient();

        const result = await client.predict('/respond', {
            message: prompt,
        });

        if (result?.data) {
            const data = result.data;
            if (Array.isArray(data)) {
                const response = data[0];
                if (typeof response === 'string') return response;
                if (response && typeof response === 'object') {
                    return JSON.stringify(response, null, 2);
                }
                return String(response);
            }
            return String(data);
        }

        return 'Received empty response from the model.';
    } catch (err) {
        clientInstance = null;

        if (err.message?.includes('queue') || err.message?.includes('Queue')) {
            throw new Error('The model is busy. Please try again in a moment.');
        }
        if (err.message?.includes('sleep') || err.message?.includes('awake')) {
            throw new Error('The Space is waking up. Please wait and try again.');
        }
        throw new Error(
            err.message || 'Could not reach the Qwen-Coder Space.'
        );
    }
}
