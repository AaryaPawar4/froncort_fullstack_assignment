import apiClient from './client';

export const prsApi = {
  getPRs: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const { data } = await apiClient.get(`/api/prs${params ? `?${params}` : ''}`);
    return data;
  },
  getPR: async (id) => {
    const { data } = await apiClient.get(`/api/prs/${id}`);
    return data;
  },
  createPR: async (payload) => {
    const { data } = await apiClient.post('/api/prs', payload);
    return data;
  },
  updatePR: async (id, payload) => {
    const { data } = await apiClient.patch(`/api/prs/${id}`, payload);
    return data;
  },
  getVersions: async (id) => {
    const { data } = await apiClient.get(`/api/prs/${id}/versions`);
    return data;
  },
  approvePR: async (id) => {
    const { data } = await apiClient.post(`/api/prs/${id}/approve`);
    return data;
  },
  requestChanges: async (id) => {
    const { data } = await apiClient.post(`/api/prs/${id}/request-changes`);
    return data;
  },
  addReviewer: async (id, userId) => {
    const { data } = await apiClient.post(`/api/prs/${id}/reviewers`, { userId });
    return data;
  },
};
