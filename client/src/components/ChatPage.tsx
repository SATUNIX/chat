import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../hooks/useApi';
import { useAuth } from '../hooks/useAuth';
import { Conversation, Message } from '../types';
import ConversationList from './ConversationList';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

const ChatPage = () => {
  const api = useApi();
  const { user, logout } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [modelInput, setModelInput] = useState('');
  const mainRef = useRef<HTMLDivElement>(null);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId),
    [conversations, activeId]
  );

  const loadConversations = async () => {
    const res = await api<{ conversations: Conversation[] }>('/api/conversations');
    setConversations(res.conversations);
    if (!activeId && res.conversations.length > 0) {
      setActiveId(res.conversations[0].id);
    }
  };

  const loadMessages = async (conversationId: string) => {
    setLoading(true);
    try {
      const res = await api<{ messages: Message[] }>(
        `/api/conversations/${conversationId}/messages`
      );
      setMessages(res.messages);
    } catch (err) {
      setStatus((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations().catch((err) => setStatus((err as Error).message));
  }, []);

  useEffect(() => {
    if (activeId) {
      loadMessages(activeId);
    } else {
      setMessages([]);
    }
  }, [activeId]);

  useEffect(() => {
    setModelInput(activeConversation?.model || '');
  }, [activeConversation?.model]);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = mainRef.current.scrollHeight;
    }
  }, [messages]);

  const handleNewConversation = async () => {
    const res = await api<{ conversation: Conversation }>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ title: 'New chat', model: activeConversation?.model }),
    });
    setConversations((prev) => [res.conversation, ...prev]);
    setActiveId(res.conversation.id);
    setMessages([]);
    return res.conversation;
  };

  const handleRename = async () => {
    if (!activeConversation) return;
    const title = prompt('Rename conversation', activeConversation.title);
    if (!title) return;
    const res = await api<{ conversation: Conversation }>(
      `/api/conversations/${activeConversation.id}`,
      { method: 'PATCH', body: JSON.stringify({ title }) }
    );
    setConversations((prev) =>
      prev.map((c) => (c.id === res.conversation.id ? res.conversation : c))
    );
  };

  const handleArchive = async () => {
    if (!activeConversation) return;
    const res = await api<{ conversation: Conversation }>(
      `/api/conversations/${activeConversation.id}`,
      { method: 'PATCH', body: JSON.stringify({ archived: !activeConversation.archived }) }
    );
    setConversations((prev) =>
      prev.map((c) => (c.id === res.conversation.id ? res.conversation : c))
    );
  };

  const handleModelUpdate = async () => {
    if (!activeConversation || !modelInput.trim()) return;
    const res = await api<{ conversation: Conversation }>(
      `/api/conversations/${activeConversation.id}`,
      { method: 'PATCH', body: JSON.stringify({ model: modelInput.trim() }) }
    );
    setConversations((prev) =>
      prev.map((c) => (c.id === res.conversation.id ? res.conversation : c))
    );
  };

  const handleDelete = async () => {
    if (!activeConversation) return;
    if (!confirm('Delete this conversation and messages?')) return;
    await api(`/api/conversations/${activeConversation.id}`, { method: 'DELETE' });
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== activeConversation.id);
      setActiveId(next[0]?.id || null);
      return next;
    });
    setMessages([]);
  };

  const handleSend = async (content: string) => {
    let conversationId = activeId;
    if (!conversationId) {
      const created = await handleNewConversation();
      conversationId = created.id;
    }
    conversationId = conversationId || conversations[0]?.id || null;
    if (!conversationId) return;
    setStatus(null);
    setLoading(true);
    try {
      const res = await api<{ messages: Message[] }>(
        `/api/conversations/${conversationId}/messages`,
        { method: 'POST', body: JSON.stringify({ content }) }
      );
      setMessages((prev) => [...prev, ...res.messages]);
      await loadConversations();
    } catch (err) {
      setStatus((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <aside
        style={{
          background: '#0f1218',
          borderRight: '1px solid var(--border)',
          padding: '18px',
          display: 'grid',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700 }}>{user?.username}</div>
            <div style={{ color: 'var(--muted)', fontSize: 12 }}>{user?.role}</div>
          </div>
          <button onClick={logout} style={iconButton}>
            ⏻
          </button>
        </div>
        <button onClick={handleNewConversation} style={primaryButton}>
          + New chat
        </button>
        <ConversationList
          conversations={conversations}
          activeId={activeId}
          onSelect={(id) => setActiveId(id)}
        />
        {user?.role === 'ADMIN' && (
          <Link to="/admin" style={{ color: 'var(--accent)' }}>
            Admin panel →
          </Link>
        )}
      </aside>

      <main
        style={{
          display: 'grid',
          gridTemplateRows: 'auto 1fr auto',
          background: '#0b0d13',
          position: 'relative',
        }}
      >
        <header
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 16 }}>
            {activeConversation?.title || 'New conversation'}
          </div>
          <span
            style={{
              padding: '4px 8px',
              borderRadius: 8,
              background: activeConversation?.archived ? '#312524' : '#1a2f1f',
              color: activeConversation?.archived ? '#fca5a5' : '#a7f3d0',
              fontSize: 12,
            }}
          >
            {activeConversation?.archived ? 'Archived' : 'Active'}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 16 }}>
            <label style={{ color: 'var(--muted)', fontSize: 12 }}>Model</label>
            <input
              value={modelInput}
              onChange={(e) => setModelInput(e.target.value)}
              style={{
                background: '#0f121b',
                border: '1px solid var(--border)',
                color: 'var(--text)',
                padding: '8px 10px',
                borderRadius: 8,
                fontFamily: 'JetBrains Mono, monospace',
                width: 180,
              }}
              disabled={!activeConversation}
            />
            <button onClick={handleModelUpdate} style={ghostButton} disabled={!activeConversation}>
              Save
            </button>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button onClick={handleRename} style={ghostButton} disabled={!activeConversation}>
              Rename
            </button>
            <button onClick={handleArchive} style={ghostButton} disabled={!activeConversation}>
              {activeConversation?.archived ? 'Unarchive' : 'Archive'}
            </button>
            <button onClick={handleDelete} style={dangerButton} disabled={!activeConversation}>
              Delete
            </button>
          </div>
        </header>

        <div
          ref={mainRef}
          className="scrollbar"
          style={{
            padding: '18px 22px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <MessageList messages={messages} loading={loading} />
        </div>
        <div
          style={{
            padding: '16px 18px',
            borderTop: '1px solid var(--border)',
            background: '#0d0f15',
          }}
        >
          <MessageInput onSend={handleSend} disabled={loading || activeConversation?.archived} />
          {status && (
            <div style={{ marginTop: 8, color: '#fca5a5', fontSize: 13 }}>
              {status}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const primaryButton: React.CSSProperties = {
  background: 'var(--accent)',
  color: '#0b1021',
  border: 'none',
  padding: '12px',
  borderRadius: 12,
  fontWeight: 700,
  fontFamily: 'JetBrains Mono, monospace',
  cursor: 'pointer',
  boxShadow: '0 14px 34px rgba(59,130,246,0.3)',
};

const iconButton: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: '#1f2430',
  border: '1px solid var(--border)',
  color: 'var(--text)',
  cursor: 'pointer',
};

const ghostButton: React.CSSProperties = {
  background: '#151821',
  border: '1px solid var(--border)',
  color: 'var(--text)',
  borderRadius: 10,
  padding: '10px 12px',
  cursor: 'pointer',
  fontFamily: 'JetBrains Mono, monospace',
};

const dangerButton: React.CSSProperties = {
  ...ghostButton,
  borderColor: 'rgba(239,68,68,0.5)',
  color: '#fca5a5',
};

export default ChatPage;
