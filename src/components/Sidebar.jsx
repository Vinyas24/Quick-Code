import { useState, useRef, useCallback } from 'react';
import { Plus, MessageSquare, Cpu, X, GripVertical, History } from 'lucide-react';

export default function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onDeleteChat,
  isOpen,
  onClose,
  width,
  onWidthChange,
  collapsed,
  onToggleCollapse,
}) {
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef(null);

  const startResize = useCallback(
    (e) => {
      if (collapsed) return; // disable resize when collapsed
      e.preventDefault();
      setIsResizing(true);

      const startX = e.clientX;
      const startWidth = width;

      const onMouseMove = (moveEvent) => {
        const delta = moveEvent.clientX - startX;
        const newWidth = Math.min(Math.max(startWidth + delta, 200), 500);
        onWidthChange(newWidth);
      };

      const onMouseUp = () => {
        setIsResizing(false);
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    },
    [width, onWidthChange, collapsed]
  );

  const sidebarStyle = collapsed
    ? { width: 56, minWidth: 56 }
    : { width, minWidth: width };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}

      <aside
        ref={sidebarRef}
        className={`sidebar ${isOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}
        style={sidebarStyle}
      >
        {/* Header — click logo to toggle collapse */}
        <div className="sidebar-header" onClick={onToggleCollapse} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          <Cpu size={22} color="#3c82ff" />
          {!collapsed && (
            <div className="sidebar-logo">
              <span className="bracket">&lt;</span>
              CodeAi
              <span className="slash">/</span>
              <span className="bracket">&gt;</span>
            </div>
          )}
        </div>

        {/* New Chat */}
        <button className="new-chat-btn" onClick={onNewChat} id="new-chat-btn" title="New Chat">
          <Plus size={16} />
          {!collapsed && 'new_chat()'}
        </button>

        <div className="sidebar-divider" />

        {/* Conversation List */}
        <div className="sidebar-conversations">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`conversation-item ${conv.id === activeId ? 'active' : ''}`}
              onClick={() => { onSelect(conv.id); onClose?.(); }}
              title={collapsed ? conv.title : ''}
            >
              <MessageSquare size={14} />
              {!collapsed && (
                <>
                  <span className="conversation-title">{conv.title}</span>
                  <button
                    className="delete-chat-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(conv.id);
                    }}
                    aria-label="Delete chat"
                    title="Delete chat"
                  >
                    <X size={13} />
                  </button>
                </>
              )}
            </div>
          ))}
          {conversations.length === 0 && (
            collapsed ? (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
                <History size={14} color="var(--text-muted)" />
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-xs)', textAlign: 'center', marginTop: 20 }}>
                // no conversations yet
              </p>
            )
          )}
        </div>

        {/* About Section */}
        {!collapsed && (
          <div className="sidebar-about">
            <div className="sidebar-about-title">// about model</div>
            <p className="sidebar-about-text">
              Powered by{' '}
              <a
                href="https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct"
                target="_blank"
                rel="noopener noreferrer"
              >
                Qwen2.5-Coder-7B
              </a>
              , an advanced code-specialized LLM by Alibaba. Excels at code generation,
              debugging, and reasoning across 90+ programming languages with 128K context window.
            </p>
          </div>
        )}

        {/* Footer */}
        {!collapsed && (
          <div className="sidebar-footer">
            powered by{' '}
            <a
              href="https://huggingface.co/spaces/v1nyas/Qwen-Coder"
              target="_blank"
              rel="noopener noreferrer"
              className="version"
            >
              qwen-coder
            </a>{' '}
            · huggingface
          </div>
        )}

        {/* Resize Handle — hidden when collapsed */}
        {!collapsed && (
          <div
            className={`sidebar-resize-handle ${isResizing ? 'active' : ''}`}
            onMouseDown={startResize}
          >
            <GripVertical size={12} />
          </div>
        )}
      </aside>
    </>
  );
}
