import { apiClient } from './api';

export const recruiterService = {
  async getDashboard() {
    const res = await apiClient.get('/recruiter/dashboard');
    return res.data;
  },

  async getProfile() {
    const res = await apiClient.get('/recruiter/profile');
    return res.data;
  },

  async updateProfile(payload) {
    const res = await apiClient.put('/recruiter/profile', payload);
    return res.data;
  },

  async getJobs() {
    const res = await apiClient.get('/recruiter/jobs');
    return res.data;
  },

  async createJob(payload) {
    const res = await apiClient.post('/recruiter/jobs', payload);
    return res.data;
  },

  async updateJob(jobId, payload) {
    const res = await apiClient.put(`/recruiter/jobs/${jobId}`, payload);
    return res.data;
  },

  async deleteJob(jobId) {
    const res = await apiClient.delete(`/recruiter/jobs/${jobId}`);
    return res.data;
  },

  async getCandidates(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && String(v).trim() !== '' && v !== 'all'
      )
    );
    const res = await apiClient.get('/recruiter/candidates', { params: cleanParams });
    return res.data;
  },

  async downloadCandidateResumeBlob(studentId) {
    const res = await apiClient.get(`/recruiter/candidates/${studentId}/resume`, {
      responseType: 'blob',
    });
    return res.data;
  },

  async getApplications(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && String(v).trim() !== '' && v !== 'all'
      )
    );
    const res = await apiClient.get('/recruiter/applications', { params: cleanParams });
    return res.data;
  },

  async updateApplicationStatus(applicationId, payload) {
    const res = await apiClient.patch(`/recruiter/applications/${applicationId}/status`, payload);
    return res.data;
  },

  async getAnalytics() {
    const res = await apiClient.get('/recruiter/analytics');
    return res.data;
  },
};
