import { Conversation } from '../types';

type Props = {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
};

const ConversationList = ({ conversations, activeId, onSelect }: Props) => {
  if (!conversations.length) {
    return (
      <div style={{ color: 'var(--muted)', fontSize: 14 }}>
        No conversations yet. Start a new chat.
      </div>
    );
  }

  return (
    <div className="scrollbar" style={{ overflowY: 'auto', display: 'grid', gap: 8 }}>
      {conversations.map((c) => (
        <button
          key={c.id}
          onClick={() => onSelect(c.id)}
          style={{
            textAlign: 'left',
            padding: '12px 10px',
            borderRadius: 10,
            border: '1px solid var(--border)',
            background: c.id === activeId ? '#1c2536' : '#10131b',
            color: 'var(--text)',
            cursor: 'pointer',
            display: 'grid',
            gap: 4,
          }}
        >
          <div style={{ fontWeight: 600 }}>{c.title}</div>
          <div style={{ color: 'var(--muted)', fontSize: 12 }}>
            {new Date(c.updatedAt).toLocaleString()}
          </div>
        </button>
      ))}
    </div>
  );
};

export default ConversationList;
