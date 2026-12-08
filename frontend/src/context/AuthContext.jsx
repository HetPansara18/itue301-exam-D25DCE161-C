import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../api';

const AuthContext = createContext(null);

function readSession() {
  try {
    const raw = localStorage.getItem('swiftparcel-session');
    return raw ? JSON.parse(raw) : { customer: null, token: null };
  } catch {
    return { customer: null, token: null };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const login = useCallback(async (email, password) => {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    const nextSession = { customer: result.customer, token: result.token };
    localStorage.setItem('swiftparcel-session', JSON.stringify(nextSession));
    setSession(nextSession);
    return result.customer;
  }, []);

  const register = useCallback(async (details) => {
    await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(details) });
    return login(details.email, details.password);
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel-session');
    setSession({ customer: null, token: null });
  }, []);

  const value = useMemo(() => ({
    customer: session.customer,
    token: session.token,
    role: session.customer?.role || null,
    login,
    register,
    logout
  }), [session, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
