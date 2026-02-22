import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { User, Terminal, Copy, Check } from 'lucide-react';

// Custom dark code theme overrides to match the hacking aesthetic
const codeTheme = {
  ...vscDarkPlus,
  'pre[class*="language-"]': {
    ...vscDarkPlus['pre[class*="language-"]'],
    background: 'transparent',
    margin: 0,
    padding: '16px',
  },
  'code[class*="language-"]': {
    ...vscDarkPlus['code[class*="language-"]'],
    background: 'transparent',
  },
};

function CodeBlock({ language, children }) {
  const [copied, setCopied] = useState(false);
  const codeString = String(children).replace(/\n$/, '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span className="code-block-lang">{language || 'code'}</span>
        <button className={`copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopy}>
          {copied ? <><Check size={12} /> copied</> : <><Copy size={12} /> copy</>}
        </button>
      </div>
      <SyntaxHighlighter
        style={codeTheme}
        language={language || 'text'}
        PreTag="pre"
        showLineNumbers
        lineNumberStyle={{ color: 'rgba(60, 130, 255, 0.15)', minWidth: '2.5em' }}
        wrapLongLines
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  );
}

export default function ChatMessage({ role, content }) {
  const isUser = role === 'user';

  const markdownComponents = useMemo(
    () => ({
      code({ node, inline, className, children, ...props }) {
        const match = /language-(\w+)/.exec(className || '');
        if (!inline && match) {
          return <CodeBlock language={match[1]}>{children}</CodeBlock>;
        }
        if (!inline) {
          return <CodeBlock language="">{children}</CodeBlock>;
        }
        return (
          <code className={className} {...props}>
            {children}
          </code>
        );
      },
    }),
    []
  );

  return (
    <div className={`message ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-avatar">
        {isUser ? <User size={18} /> : <Terminal size={18} />}
      </div>
      <div className="message-content">
        {isUser ? (
          <p>{content}</p>
        ) : (
          <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
        )}
      </div>
    </div>
  );
}
