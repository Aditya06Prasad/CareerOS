import { apiClient, setInMemoryAuthToken } from './api';

export const authService = {
  async login({ email, password, role }) {
    const res = await apiClient.post('/auth/login', {
      email: email?.trim(),
      password,
      role: role || undefined,
    });
    const { token, user, message } = res.data;
    setInMemoryAuthToken(token);
    return { token, user, message };
  },

  async register(payload) {
    const res = await apiClient.post('/auth/register', payload);
    const { token, user, message } = res.data;
    setInMemoryAuthToken(token);
    return { token, user, message };
  },

  async getCurrentUser() {
    const res = await apiClient.get('/auth/me');
    return res.data;
  },

  async checkBackendHealth() {
    const res = await apiClient.get('/test/db');
    return res.data;
  },

  logout() {
    setInMemoryAuthToken(null);
  },
};
