import { apiClient } from './api';

export const studentService = {
  async getDashboard() {
    const res = await apiClient.get('/student/dashboard');
    return res.data;
  },

  async getProfile() {
    const res = await apiClient.get('/student/profile');
    return res.data;
  },

  async updateProfile(payload) {
    const res = await apiClient.put('/student/profile', payload);
    return res.data;
  },

  async getResume() {
    const res = await apiClient.get('/student/resume');
    return res.data;
  },

  async uploadResume(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/student/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async downloadResumeBlob() {
    const res = await apiClient.get('/student/resume/download', {
      responseType: 'blob',
    });
    return res.data;
  },

  async deleteResume() {
    const res = await apiClient.delete('/student/resume');
    return res.data;
  },

  async getApplications() {
    const res = await apiClient.get('/student/applications');
    return res.data;
  },

  async applyToJob(jobId, coverNote = '') {
    const res = await apiClient.post('/student/applications', { jobId, coverNote });
    return res.data;
  },

  async getSkillGapIntegration() {
    const res = await apiClient.get('/student/ai/skill-gap');
    return res.data;
  },

  async getRoadmapIntegration() {
    const res = await apiClient.get('/student/ai/roadmap');
    return res.data;
  },

  async sendAssistantMessage(message) {
    const res = await apiClient.post('/student/ai/assistant', { message });
    return res.data;
  },
};
