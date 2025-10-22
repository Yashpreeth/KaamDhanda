import axios from 'axios';
import { handleApiError } from '../utils/errorHandler';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorMessage = handleApiError(error);
    return Promise.reject({ message: errorMessage });
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  verifyEmail: (token) => api.get(`/auth/verify/${token}`),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data)
};

// Reviews API
export const reviewsAPI = {
  createReview: (companyId, reviewData) => 
    api.post(`/companies/${companyId}/reviews`, reviewData),
  updateReview: (reviewId, reviewData) => 
    api.put(`/reviews/${reviewId}`, reviewData),
  deleteReview: (reviewId) => 
    api.delete(`/reviews/${reviewId}`),
  getReviews: (companyId, params) => 
    api.get(`/companies/${companyId}/reviews`, { params }),
  markHelpful: (reviewId) => 
    api.post(`/reviews/${reviewId}/helpful`),
  getStats: (companyId) => 
    api.get(`/companies/${companyId}/reviews/stats`)
};

// Appeals API
export const appealsAPI = {
  createAppeal: (appealData) => 
    api.post('/appeals', appealData),
  getAppeals: (params) => 
    api.get('/appeals', { params }),
  processAppeal: (appealId, data) => 
    api.put(`/appeals/${appealId}`, data)
};

// Companies API
export const companiesAPI = {
  create: (companyData) => 
    api.post('/companies', companyData),
  update: (companyId, companyData) => 
    api.put(`/companies/${companyId}`, companyData),
  get: (companyId) => 
    api.get(`/companies/${companyId}`),
  list: (params) => 
    api.get('/companies', { params }),
  verify: (companyId) => 
    api.post(`/companies/${companyId}/verify`),
  getStats: (companyId) => 
    api.get(`/companies/${companyId}/stats`)
};

// Jobs API
export const jobsAPI = {
  create: (jobData) => 
    api.post('/jobs', jobData),
  update: (jobId, jobData) => 
    api.put(`/jobs/${jobId}`, jobData),
  delete: (jobId) => 
    api.delete(`/jobs/${jobId}`),
  get: (jobId) => 
    api.get(`/jobs/${jobId}`),
  list: (params) => 
    api.get('/jobs', { params }),
  apply: (jobId, applicationData) => 
    api.post(`/jobs/${jobId}/apply`, applicationData),
  getApplications: (jobId) => 
    api.get(`/jobs/${jobId}/applications`)
};

// Notifications API
export const notificationsAPI = {
  getAll: (params) => 
    api.get('/notifications', { params }),
  markAsRead: (notificationId) => 
    api.put(`/notifications/${notificationId}/read`),
  markAllAsRead: () => 
    api.put('/notifications/read-all'),
  getUnreadCount: () => 
    api.get('/notifications/unread-count'),
  updatePreferences: (preferences) => 
    api.put('/users/notification-preferences', preferences)
};

// Admin API
export const adminAPI = {
  getDashboard: () => 
    api.get('/admin/dashboard'),
  getUsers: (params) => 
    api.get('/admin/users', { params }),
  updateUser: (userId, userData) => 
    api.put(`/admin/users/${userId}`, userData),
  moderateReview: (reviewId, data) => 
    api.put(`/admin/reviews/${reviewId}/moderate`, data),
  getActivityLogs: (params) => 
    api.get('/admin/activity-logs', { params }),
  getStats: (timeframe) => 
    api.get('/admin/stats', { params: { timeframe } })
};

export default api;