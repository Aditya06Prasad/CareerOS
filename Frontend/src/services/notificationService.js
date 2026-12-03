import { apiClient } from './api';

export const notificationService = {
  async list() {
    const res = await apiClient.get('/notifications');
    return res.data;
  },

  async toggleRead(id) {
    const res = await apiClient.patch(`/notifications/${id}/read`);
    return res.data;
  },

  async markAllRead() {
    const res = await apiClient.patch('/notifications/read-all');
    return res.data;
  },
};
