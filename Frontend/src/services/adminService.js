import { apiClient } from './api';

export const adminService = {
  async getDashboard() {
    const res = await apiClient.get('/admin/dashboard');
    return res.data;
  },

  async getUsers(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && String(v).trim() !== '' && v !== 'all'
      )
    );
    const res = await apiClient.get('/admin/users', { params: cleanParams });
    return res.data;
  },

  async updateUserStatus(userId, status) {
    const res = await apiClient.patch(`/admin/users/${userId}/status`, { status });
    return res.data;
  },

  async getRecruiters(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && String(v).trim() !== '' && v !== 'all'
      )
    );
    const res = await apiClient.get('/admin/recruiters', { params: cleanParams });
    return res.data;
  },

  async updateRecruiterVerification(profileId, status, remarks = '') {
    const res = await apiClient.patch(`/admin/recruiters/${profileId}/verification`, {
      status,
      remarks,
    });
    return res.data;
  },

  async getJobs(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && String(v).trim() !== '' && v !== 'all'
      )
    );
    const res = await apiClient.get('/admin/jobs', { params: cleanParams });
    return res.data;
  },

  async updateJobApproval(jobId, approvalStatus, moderationReason = '') {
    const res = await apiClient.patch(`/admin/jobs/${jobId}/approval`, {
      approvalStatus,
      moderationReason,
    });
    return res.data;
  },

  async removeJob(jobId) {
    const res = await apiClient.delete(`/admin/jobs/${jobId}`);
    return res.data;
  },

  async getAnalytics() {
    const res = await apiClient.get('/admin/analytics');
    return res.data;
  },

  async getSecurityEvents(severity = 'all') {
    const params = severity && severity !== 'all' ? { severity } : {};
    const res = await apiClient.get('/admin/security-events', { params });
    return res.data;
  },

  async acknowledgeSecurityEvent(eventId) {
    const res = await apiClient.patch(`/admin/security-events/${eventId}/acknowledge`);
    return res.data;
  },
};
