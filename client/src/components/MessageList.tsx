import { Message } from '../types';

type Props = {
  messages: Message[];
  loading: boolean;
};

const MessageList = ({ messages, loading }: Props) => {
  if (!messages.length) {
    return (
      <div style={{ color: 'var(--muted)', fontSize: 14 }}>
        Start a conversation by typing a prompt below.
      </div>
    );
  }

  return (
    <>
      {messages.map((msg) => (
        <div
          key={msg.id}
          style={{
            display: 'grid',
            gap: 6,
            padding: '12px 14px',
            background: msg.role === 'assistant' ? '#151c29' : '#11141b',
            border: '1px solid var(--border)',
            borderRadius: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                color: msg.role === 'assistant' ? 'var(--accent)' : '#7dd3fc',
              }}
            >
              {msg.role}
            </span>
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>
              {new Date(msg.createdAt).toLocaleTimeString()}
            </span>
          </div>
          <pre
            style={{
              margin: 0,
              whiteSpace: 'pre-wrap',
              fontFamily: 'JetBrains Mono, monospace',
              lineHeight: 1.5,
              color: '#e0e7ff',
            }}
          >
            {msg.content}
          </pre>
        </div>
      ))}
      {loading && (
        <div
          style={{
            color: 'var(--muted)',
            fontStyle: 'italic',
            fontSize: 13,
          }}
        >
          Model is thinking...
        </div>
      )}
    </>
  );
};

export default MessageList;
