import { useMemo } from 'react';
import { useAuth } from './useAuth';

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export const useApi = () => {
  const { token, logout } = useAuth();

  return useMemo(
    () =>
      async <T>(path: string, options: RequestInit = {}): Promise<T> => {
        const res = await fetch(`${API_BASE}${path}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (res.status === 401) {
          logout();
          throw new Error('Session expired. Please log in again.');
        }
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(payload.error || 'Request failed');
        }
        return res.json() as Promise<T>;
      },
    [token, logout]
  );
};

export default useApi;
