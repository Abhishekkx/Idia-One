import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/index.js';
import { tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!tokenStore.get());

  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi
      .me()
      .then((res) => setUser(res.data.user))
      .catch(() => tokenStore.clear())
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('ocai:unauthorized', onUnauthorized);
    return () => window.removeEventListener('ocai:unauthorized', onUnauthorized);
  }, []);

  const startSession = useCallback(({ token, user: account }) => {
    tokenStore.set(token);
    setUser(account);
    return account;
  }, []);

  const login = useCallback(async (credentials) => startSession((await authApi.login(credentials)).data), [startSession]);

  const register = useCallback(async (details) => startSession((await authApi.register(details)).data), [startSession]);

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => null);
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, isAdmin: user?.role === 'admin', login, register, logout }),
    [user, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
