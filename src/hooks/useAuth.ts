import { useEffect } from 'react';
import { apiClient } from '../services/api';
import { authApi } from '../services/authApi';
import { useAuthStore } from '../stores/authStore';

export const useAuth = () => {
  const { user, isLoading, isAuthenticated, setUser, setLoading, logout: clearStore } = useAuthStore();

  useEffect(() => {
    (async () => {
      try {
        const token = await apiClient.getToken();
        if (token) {
          const userData = await authApi.getMe();
          setUser(userData);
        } else {
          setLoading(false);
        }
      } catch {
        await apiClient.removeToken();
        setLoading(false);
      }
    })();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    const { user: userData } = await authApi.login(email, password);
    setUser(userData);
    return userData;
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    const { user: userData } = await authApi.register(name, email, password);
    setUser(userData);
    return userData;
  };

  const signOut = async () => {
    try {
      await authApi.logout();
    } finally {
      clearStore();
    }
  };

  const resetPassword = async (_email: string) => {
    throw new Error('Password reset not implemented - users should contact support');
  };

  return { user, isLoading, isAuthenticated, signInWithEmail, signUpWithEmail, signOut, resetPassword };
};
