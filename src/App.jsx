import { useState, useRef, useEffect, useCallback } from 'react';
import { Menu, Terminal, Code2, Zap, Braces } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import TypingIndicator from './components/TypingIndicator';
import MatrixRain from './components/MatrixRain';
import { sendToQwenCoder } from './api';

const SUGGESTIONS = [
  { icon: <Code2 size={18} />, text: 'Write a Python function to sort a list using merge sort' },
  { icon: <Braces size={18} />, text: 'Create a REST API in Node.js with Express' },
  { icon: <Zap size={18} />, text: 'Build a React hook for debounced search input' },
  { icon: <Terminal size={18} />, text: 'Write a bash script to monitor disk usage' },
];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export default function App() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState({}); // { convId: [{ role, content }] }
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const messagesEndRef = useRef(null);

  const activeMessages = activeConvId ? messages[activeConvId] || [] : [];

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages, isLoading]);

  const createNewChat = useCallback(() => {
    const id = generateId();
    setConversations((prev) => [{ id, title: 'New Chat' }, ...prev]);
    setActiveConvId(id);
    setError(null);
    setIsLoading(false);
    setSidebarOpen(false);
  }, []);

  const deleteChat = useCallback((id) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    setMessages((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (activeConvId === id) {
      setActiveConvId(null);
      setError(null);
    }
  }, [activeConvId]);

  const sendMessage = useCallback(
    async (text) => {
      let convId = activeConvId;

      // If no active conversation, create one
      if (!convId) {
        convId = generateId();
        const title = text.length > 40 ? text.slice(0, 40) + '…' : text;
        setConversations((prev) => [{ id: convId, title }, ...prev]);
        setActiveConvId(convId);
      } else {
        // Update title if first message
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId && c.title === 'New Chat'
              ? { ...c, title: text.length > 40 ? text.slice(0, 40) + '…' : text }
              : c
          )
        );
      }

      const userMsg = { role: 'user', content: text };

      // Snapshot history BEFORE adding the new user message (for context)
      const historySnapshot = (messages[convId] || []).slice(-10);

      // Add user message immediately
      setMessages((prev) => ({
        ...prev,
        [convId]: [...(prev[convId] || []), userMsg],
      }));
      setError(null);
      setIsLoading(true);

      // Insert a placeholder assistant message that we'll stream into
      const assistantPlaceholderId = generateId();
      setMessages((prev) => ({
        ...prev,
        [convId]: [
          ...(prev[convId] || []),
          { role: 'assistant', content: '', _id: assistantPlaceholderId },
        ],
      }));

      try {
        await sendToQwenCoder(
          historySnapshot,
          text,
          // onChunk — append each streaming delta to the assistant message
          (delta) => {
            setMessages((prev) => {
              const msgs = prev[convId] || [];
              const lastIdx = msgs.length - 1;
              if (lastIdx < 0 || msgs[lastIdx].role !== 'assistant') return prev;
              const updated = msgs.map((m, i) =>
                i === lastIdx ? { ...m, content: m.content + delta } : m
              );
              return { ...prev, [convId]: updated };
            });
          }
        );
      } catch (err) {
        // Remove the empty placeholder on error
        setMessages((prev) => {
          const msgs = (prev[convId] || []).filter(
            (m) => !(m.role === 'assistant' && m.content === '')
          );
          return { ...prev, [convId]: msgs };
        });
        setError(err.message || 'Something went wrong. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [activeConvId, messages]
  );

  return (
    <>
      <MatrixRain />
      <div className="grid-overlay" />

      <div className="app-container">
        <Sidebar
          conversations={conversations}
          activeId={activeConvId}
          onSelect={(id) => { setActiveConvId(id); setError(null); setShowAbout(false); }}
          onNewChat={() => { createNewChat(); setShowAbout(false); }}
          onDeleteChat={deleteChat}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          width={sidebarWidth}
          onWidthChange={setSidebarWidth}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          showAbout={showAbout}
          onShowAbout={() => { setShowAbout(true); setActiveConvId(null); setSidebarOpen(false); }}
        />

        <main className="chat-area">
          {/* Header */}
          <header className="chat-header">
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)} id="mobile-menu">
              <Menu size={18} />
            </button>
            <div className="chat-header-title">
              <span className="status-dot" />
              <span>qwen-coder@terminal</span>
            </div>
            <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>
              v2.5-coder
            </span>
          </header>

          {/* Messages */}
          <div className="messages-container" id="messages-container">
            {showAbout ? (
              <div className="about-page">
                <div className="about-page-icon">🤖</div>
                <h1 className="about-page-title">Qwen2.5-Coder-7B-Instruct</h1>
                <div className="about-page-badge">Code LLM · 7B Parameters · 128K Context</div>
                <div className="about-page-content">
                  <div className="about-card">
                    <h3>// Overview</h3>
                    <p>
                      Qwen2.5-Coder-7B-Instruct is an advanced code-specialized large language model
                      developed by Alibaba's Qwen team. It is instruction-tuned for accurate and
                      helpful code generation, debugging, explanation, and optimization tasks.
                    </p>
                  </div>
                  <div className="about-card">
                    <h3>// Capabilities</h3>
                    <ul>
                      <li>Code generation across <strong>90+ programming languages</strong></li>
                      <li>Intelligent debugging and error detection</li>
                      <li>Code explanation and documentation</li>
                      <li>Refactoring and optimization suggestions</li>
                      <li>128K token context window for large codebases</li>
                    </ul>
                  </div>
                  <div className="about-card">
                    <h3>// Model Details</h3>
                    <ul>
                      <li><strong>Architecture:</strong> Transformer decoder-only</li>
                      <li><strong>Parameters:</strong> 7 Billion</li>
                      <li><strong>Context Length:</strong> 131,072 tokens</li>
                      <li><strong>License:</strong> Apache 2.0</li>
                      <li><strong>Developer:</strong> Alibaba Qwen Team</li>
                    </ul>
                  </div>
                  <a
                    className="about-page-link"
                    href="https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View on HuggingFace →
                  </a>
                </div>
              </div>
            ) : activeMessages.length === 0 && !isLoading ? (
              <div className="welcome-screen">
                <div className="welcome-icon">
                  <Terminal size={36} />
                </div>
                <h1 className="welcome-title">&lt;CodeAi/&gt;</h1>
                <p className="welcome-subtitle">
                  Your AI-powered code assistant. Ask me to write, debug, explain,
                  or optimise any code. Powered by Qwen-Coder on HuggingFace.
                </p>
                <div className="welcome-suggestions">
                  {SUGGESTIONS.map((s, i) => (
                    <div
                      key={i}
                      className="suggestion-card"
                      onClick={() => sendMessage(s.text)}
                    >
                      <div className="suggestion-icon">{s.icon}</div>
                      {s.text}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {activeMessages
                  .filter((msg) => !(msg.role === 'assistant' && msg.content === '' && !isLoading))
                  .map((msg, i) => (
                    <ChatMessage key={i} role={msg.role} content={msg.content} isStreaming={isLoading && i === activeMessages.length - 1 && msg.role === 'assistant'} />
                  ))}
                {isLoading && (activeMessages.length === 0 || activeMessages[activeMessages.length - 1]?.content === '') && <TypingIndicator />}
                {error && (
                  <div className="error-message">
                    <span style={{ fontSize: 16 }}>⚠</span>
                    {error}
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <ChatInput onSend={sendMessage} disabled={isLoading} />
        </main>
      </div>
    </>
  );
}
