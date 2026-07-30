import apiClient from './client';

export const ticketsApi = {
  listTickets: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const { data } = await apiClient.get(`/api/tickets${params ? `?${params}` : ''}`);
    return data;
  },
  
  getTicket: async (id) => {
    const { data } = await apiClient.get(`/api/tickets/${id}`);
    return data;
  },
  
  createTicket: async (ticketData) => {
    const { data } = await apiClient.post('/api/tickets', ticketData);
    return data;
  },
  
  updateTicket: async (id, updateData) => {
    const { data } = await apiClient.patch(`/api/tickets/${id}`, updateData);
    return data;
  },
  
  deleteTicket: async (id) => {
    const { data } = await apiClient.delete(`/api/tickets/${id}`);
    return data;
  },
  
  getComments: async (ticketId) => {
    const { data } = await apiClient.get(`/api/tickets/${ticketId}/comments`);
    return data;
  },
  
  addComment: async (ticketId, body) => {
    const { data } = await apiClient.post(`/api/tickets/${ticketId}/comments`, { body });
    return data;
  },
  
  getSharedTickets: async () => {
    const { data } = await apiClient.get('/api/tickets/shared');
    return data;
  },
  
  shareTicket: async (ticketId, userId) => {
    const { data } = await apiClient.post(`/api/tickets/${ticketId}/share`, { userId });
    return data;
  }
};
