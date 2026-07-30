import axios from 'axios';
import { useMemo } from 'react';

export const useApi = () => {
  return useMemo(() => {
    const api = axios.create({
      baseURL: '', // proxy handles /api
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            await axios.post('/api/auth/refresh', {}, { withCredentials: true });
            return api(originalRequest);
          } catch (refreshError) {
            // refresh failed
            return Promise.reject(refreshError);
          }
        }
        return Promise.reject(error);
      }
    );

    return api;
  }, []);
};
