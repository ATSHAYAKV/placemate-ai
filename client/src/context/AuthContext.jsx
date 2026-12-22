import { createContext, useCallback, useEffect, useState } from 'react';
import { api, readApiError, tokenStorage } from '../services/api.js';
import { currentUserRequest, loginRequest, registerRequest } from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // 'loading' while checking a saved login, 'error' if the server cannot be reached, otherwise 'ready'.
  const [status, setStatus] = useState(tokenStorage.get() ? 'loading' : 'ready');
  const [errorMessage, setErrorMessage] = useState('');

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setStatus('ready');
  }, []);

  const loadUser = useCallback(async () => {
    setStatus('loading');
    try {
      setUser(await currentUserRequest());
      setStatus('ready');
    } catch (error) {
      const { status: httpStatus, message } = readApiError(error);
      if (httpStatus === 401) return logout();
      // The login may still be valid, so keep the token and offer a retry.
      setErrorMessage(message);
      setStatus('error');
    }
  }, [logout]);

  useEffect(() => {
    if (tokenStorage.get()) loadUser();
  }, [loadUser]);

  // If any request says the session has expired, go back to the login page.
  useEffect(() => {
    const interceptor = api.interceptors.response.use(undefined, (error) => {
      if (error.response?.status === 401 && tokenStorage.get()) logout();
      return Promise.reject(error);
    });
    return () => api.interceptors.response.eject(interceptor);
  }, [logout]);

  // Logging out in one tab logs out the others too.
  useEffect(() => {
    const onStorage = () => { if (!tokenStorage.get()) logout(); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [logout]);

  function startSession(session) {
    tokenStorage.set(session.token);
    setUser(session.user);
  }

  const login = async (details) => startSession(await loginRequest(details));
  const register = async (details) => startSession(await registerRequest(details));

  return (
    <AuthContext value={{ user, status, errorMessage, login, register, logout, retry: loadUser, updateUser: setUser }}>
      {children}
    </AuthContext>
  );
}
