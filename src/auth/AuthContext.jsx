import { createContext, useContext, useEffect, useState } from 'react';
import { apiGet } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('route_token'));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('route_user') || 'null');
    } catch {
      return null;
    }
  });
  const [initializing, setInitializing] = useState(() => !!localStorage.getItem('route_token'));

  useEffect(() => {
    if (!token) {
      setInitializing(false);
      return undefined;
    }
    let active = true;
    apiGet('/users/profile-data')
      .then((res) => {
        if (!active) return;
        const nextUser = res?.data?.user;
        if (nextUser) {
          setUser(nextUser);
          localStorage.setItem('route_user', JSON.stringify(nextUser));
        }
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem('route_token');
        localStorage.removeItem('route_user');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setInitializing(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  function signIn(data) {
    localStorage.setItem('route_token', data.token);
    localStorage.setItem('route_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setInitializing(false);
  }

  function updateToken(nextToken) {
    localStorage.setItem('route_token', nextToken);
    setToken(nextToken);
  }

  function updateUser(nextUser) {
    localStorage.setItem('route_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function logout() {
    localStorage.removeItem('route_token');
    localStorage.removeItem('route_user');
    setToken(null);
    setUser(null);
  }

  const value = { user, initializing, isAuthenticated: !!token, signIn, updateToken, updateUser, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
