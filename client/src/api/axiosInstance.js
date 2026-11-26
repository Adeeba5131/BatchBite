import axios from 'axios';
import { handleMockRequest } from './mockService';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 4000, // Quick 4s timeout so UI never hangs if server is offline
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('batchbite_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: automatically falls back to in-browser demo data if backend is offline!
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // If backend is offline, proxy fails (500/504), network error, or 404
    const isNetworkOrOffline =
      !error.response ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED' ||
      error.response.status === 500 ||
      error.response.status === 502 ||
      error.response.status === 504 ||
      (error.response.status === 401 && error.config?.url?.includes('/api/auth/login'));

    if (isNetworkOrOffline) {
      try {
        console.warn(`[BatchBite] Server not reachable. Seamlessly switching to in-browser mock database.`);
        const mockResponse = await handleMockRequest(error.config);
        return mockResponse;
      } catch (mockErr) {
        return Promise.reject(mockErr);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
