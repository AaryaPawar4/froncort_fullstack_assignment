import apiClient from './client';

export const sessionApi = {
  getOrgMembers: async () => {
    const { data } = await apiClient.get('/api/session/org-members');
    return data;
  },
};
