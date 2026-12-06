import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from '../services/spotifyAuth';
import { getMe } from '../services/spotify';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // loading | authenticated | guest
  const [status, setStatus] = useState(auth.hasSession() ? 'loading' : 'guest');

  const refresh = useCallback(async () => {
    if (!auth.hasSession()) {
      setUser(null);
      setStatus('guest');
      return;
    }
    setStatus('loading');
    try {
      setUser(await getMe());
      setStatus('authenticated');
    } catch (error) {
      console.error(error);
      auth.logout();
      setUser(null);
      setStatus('guest');
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    auth.logout();
    setUser(null);
    setStatus('guest');
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isLoggedIn: status === 'authenticated',
      configured: auth.isConfigured(),
      login: auth.login,
      logout,
      refresh,
    }),
    [user, status, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
