import apiClient from './client';

export const auditApi = {
  getLogs: async (filters = {}) => {
    const params = new URLSearchParams(
      Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
    ).toString();
    const { data } = await apiClient.get(`/api/audit${params ? `?${params}` : ''}`);
    return data;
  },
  exportCsv: async (filters = {}) => {
    const params = new URLSearchParams(
      Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
    ).toString();
    const response = await apiClient.get(`/api/audit/export${params ? `?${params}` : ''}`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'audit-log.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};
