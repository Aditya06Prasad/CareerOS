import { useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getInMemoryAuthToken, setInMemoryAuthToken } from '../services/api';
import { readStorage, removeStorage, writeStorage } from '../utils/storage';
import { AuthContext } from './contextInstances';

const SESSION_KEY = 'auth_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (!getInMemoryAuthToken()) {
      removeStorage(SESSION_KEY);
      return null;
    }
    return readStorage(SESSION_KEY, null);
  });
  const [authLoading, setAuthLoading] = useState(() => Boolean(getInMemoryAuthToken()));

  useEffect(() => {
    const token = getInMemoryAuthToken();
    if (!token) {
      return;
    }

    let cancelled = false;
    authService
      .getCurrentUser()
      .then((freshUser) => {
        if (!cancelled) {
          setUser(freshUser);
          writeStorage(SESSION_KEY, freshUser);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setInMemoryAuthToken(null);
          setUser(null);
          removeStorage(SESSION_KEY);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async ({ email, password, role }) => {
    const result = await authService.login({ email, password, role });
    setUser(result.user);
    writeStorage(SESSION_KEY, result.user);
    return result.user;
  }, []);

  const register = useCallback(async (payload) => {
    const result = await authService.register(payload);
    setUser(result.user);
    writeStorage(SESSION_KEY, result.user);
    return result.user;
  }, []);

  const updateSessionUser = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      writeStorage(SESSION_KEY, next);
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    removeStorage(SESSION_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user && getInMemoryAuthToken()),
        role: user?.role || null,
        login,
        register,
        updateSessionUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
