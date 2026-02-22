import { Terminal } from 'lucide-react';

export default function TypingIndicator() {
  return (
    <div className="typing-indicator">
      <div className="message-avatar" style={{
        background: 'rgba(60, 130, 255, 0.08)',
        border: '1px solid rgba(60, 130, 255, 0.2)',
        color: '#3c82ff',
        width: 36,
        height: 36,
        minWidth: 36,
        borderRadius: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 0 15px rgba(60, 130, 255, 0.08)',
      }}>
        <Terminal size={18} />
      </div>
      <div>
        <div className="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div className="typing-label">
          qwen-coder processing <span className="cursor-blink"></span>
        </div>
      </div>
    </div>
  );
}
