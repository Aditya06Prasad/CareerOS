import { apiClient } from './api';

export const jobService = {
  async listJobs(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '' && v !== 'all')
    );
    const res = await apiClient.get('/jobs', { params: cleanParams });
    return res.data;
  },

  async getJobById(id) {
    const res = await apiClient.get(`/jobs/${id}`);
    return res.data;
  },
};
