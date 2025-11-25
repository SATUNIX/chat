import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import useApi from '../hooks/useApi';

type Mode = 'login' | 'register';

const AuthPage = ({ mode }: { mode: Mode }) => {
  const navigate = useNavigate();
  const api = useApi();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api<{ token: string; user: any }>(`/api/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      login(res.token, res.user);
      navigate('/chat');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#0f1115',
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{
          width: 400,
          padding: '32px',
          display: 'grid',
          gap: '16px',
          borderRadius: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>HF Chat</div>
          <div style={{ color: 'var(--muted)' }}>
            {mode === 'login' ? 'Sign in to continue' : 'Create an account'}
          </div>
        </div>
        <label style={{ display: 'grid', gap: 8 }}>
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            minLength={3}
            style={inputStyle}
            autoComplete="username"
          />
        </label>
        <label style={{ display: 'grid', gap: 8 }}>
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            style={inputStyle}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </label>
        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#fca5a5',
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid rgba(239,68,68,0.3)',
            }}
          >
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          style={{
            background: 'var(--accent)',
            color: '#0b1021',
            border: 'none',
            borderRadius: 10,
            padding: '12px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)',
            transition: 'transform 120ms ease, box-shadow 120ms ease',
          }}
        >
          {loading ? 'Working...' : mode === 'login' ? 'Sign in' : 'Register'}
        </button>
        <div style={{ color: 'var(--muted)', fontSize: 14 }}>
          {mode === 'login' ? (
            <>
              Need an account? <Link to="/register">Register</Link>
            </>
          ) : (
            <>
              Already registered? <Link to="/login">Sign in</Link>
            </>
          )}
        </div>
      </form>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  background: '#0f121b',
  border: '1px solid var(--border)',
  color: 'var(--text)',
  padding: '12px 14px',
  borderRadius: 10,
  fontFamily: 'JetBrains Mono, monospace',
};

export default AuthPage;
