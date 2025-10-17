import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle errors globally
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.message);
    } else {
      // Error in request setup
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// API Endpoints
export const emailsAPI = {
  // Get recent emails
  getRecent: (limit: number = 20) => api.get(`/emails/recent?limit=${limit}`),

  // Search emails
  search: (query: string) => api.get(`/emails?query=${query}`),

  // Get emails by folder
  getByFolder: (folder: string, limit: number = 50) =>
    api.get(`/emails/folder/${folder}?limit=${limit}`),

  // Get emails by account
  getByAccount: (accountId: string, limit: number = 50) =>
    api.get(`/emails/account/${accountId}?limit=${limit}`),

  // Get unread emails
  getUnread: (limit: number = 50) => api.get(`/emails/unread?limit=${limit}`),

  // Get emails by category
  getByCategory: (category: string, limit: number = 50) =>
    api.get(`/emails?category=${category}&limit=${limit}`),

  // Get statistics
  getStats: () => api.get('/emails/stats'),
};

export const classificationAPI = {
  // Get AI service status
  getStatus: () => api.get('/api/classify/status'),

  // Get categories
  getCategories: () => api.get('/api/classify/categories'),

  // Classify text
  classifyText: (data: { subject: string; from: string; body?: string }) =>
    api.post('/api/classify/text', data),

  // Batch classify
  batchClassify: (accountId: string, limit: number = 50) =>
    api.post(`/api/classify/batch/${accountId}?limit=${limit}`),
};

export const notificationsAPI = {
  // Get notification status
  getStatus: () => api.get('/api/notifications/status'),

  // Send test notification
  sendTest: (channel?: string) => api.post('/api/notifications/test', { channel }),

  // Get statistics
  getStats: () => api.get('/api/notifications/stats'),
};

export const searchAPI = {
  // Full-text search
  search: (query: object) => api.post('/api/search', query),

  // Get statistics
  getStatistics: () => api.get('/api/search/statistics'),

  // Search by folder
  searchByFolder: (folder: string, limit: number = 50) =>
    api.get(`/api/search/folder/${folder}?limit=${limit}`),

  // Search by account
  searchByAccount: (accountId: string, limit: number = 50) =>
    api.get(`/api/search/account/${accountId}?limit=${limit}`),
};

export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;

