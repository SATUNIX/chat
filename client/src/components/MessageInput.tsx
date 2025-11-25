import { useState } from 'react';

const MessageInput = ({
  onSend,
  disabled,
}: {
  onSend: (content: string) => void;
  disabled?: boolean;
}) => {
  const [value, setValue] = useState('');

  const submit = () => {
    if (!value.trim() || disabled) return;
    onSend(value.trim());
    setValue('');
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div
      className="card"
      style={{
        padding: '10px',
        borderRadius: 14,
        background: '#0f121a',
        border: '1px solid var(--border)',
      }}
    >
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKey}
        placeholder={disabled ? 'Conversation archived' : 'Type a message...'}
        style={{
          width: '100%',
          minHeight: 80,
          background: 'transparent',
          border: 'none',
          color: 'var(--text)',
          fontFamily: 'JetBrains Mono, monospace',
          resize: 'vertical',
          outline: 'none',
        }}
        disabled={disabled}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={submit}
          disabled={disabled}
          style={{
            background: 'var(--accent)',
            border: 'none',
            color: '#0b1021',
            padding: '10px 16px',
            borderRadius: 10,
            cursor: disabled ? 'not-allowed' : 'pointer',
            fontWeight: 700,
            fontFamily: 'JetBrains Mono, monospace',
            opacity: disabled ? 0.6 : 1,
          }}
        >
          Send ⏎
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
