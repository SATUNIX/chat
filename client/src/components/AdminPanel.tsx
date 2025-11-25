import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useApi, { API_BASE } from '../hooks/useApi';
import { useAuth } from '../hooks/useAuth';

type UserRow = { id: string; username: string; role: string; createdAt: string };

const AdminPanel = () => {
  const api = useApi();
  const { user, token } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [logs, setLogs] = useState<string>('Loading logs...');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!token) {
      setError('Missing session token');
      return;
    }
    try {
      const [userRes, logRes] = await Promise.all([
        api<{ users: UserRow[] }>('/api/admin/users'),
        fetchLogs(),
      ]);
      setUsers(userRes.users);
      setLogs(logRes);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const fetchLogs = async () => {
    if (!token) {
      throw new Error('Unauthorized');
    }
    const res = await fetch(`${API_BASE}/api/admin/logs`, {
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
    });
    if (!res.ok) {
      throw new Error('Unable to load logs');
    }
    return res.text();
  };

  useEffect(() => {
    load();
  }, [token]);

  return (
    <div style={{ padding: 24, color: 'var(--text)', background: 'var(--bg)', minHeight: '100vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <Link to="/chat" style={{ color: 'var(--accent)' }}>
          ← Back to chat
        </Link>
        <div style={{ fontWeight: 700, fontSize: 20 }}>Admin panel</div>
        <div style={{ color: 'var(--muted)' }}>{user?.username}</div>
      </div>
      {error && (
        <div
          style={{
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            padding: 10,
            borderRadius: 10,
            marginBottom: 12,
          }}
        >
          {error}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Users</div>
          <div className="scrollbar" style={{ maxHeight: 400, overflow: 'auto', display: 'grid', gap: 8 }}>
            {users.map((u) => (
              <div
                key={u.id}
                style={{
                  background: '#11141b',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{u.username}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                    Joined {new Date(u.createdAt).toLocaleString()}
                  </div>
                </div>
                <span
                  style={{
                    padding: '4px 8px',
                    borderRadius: 8,
                    background: u.role === 'ADMIN' ? '#1f2e1f' : '#1a2333',
                    color: u.role === 'ADMIN' ? '#a7f3d0' : '#cbd5f5',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 12,
                  }}
                >
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="card" style={{ padding: 16, minHeight: 300 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: 700 }}>Recent logs</div>
            <button
              onClick={load}
              style={{
                background: '#11141b',
                border: '1px solid var(--border)',
                color: 'var(--text)',
                padding: '6px 10px',
                borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              Refresh
            </button>
          </div>
          <pre
            className="scrollbar"
            style={{
              background: '#0b0d13',
              borderRadius: 10,
              border: '1px solid var(--border)',
              padding: 12,
              maxHeight: 400,
              overflow: 'auto',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              color: '#cbd5f5',
            }}
          >
            {logs}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
