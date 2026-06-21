import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE_URL, timeout: 15000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  completeOnboarding: (data) => api.post('/auth/complete-onboarding', data),
  refreshToken: () => api.post('/auth/refresh-token'),
};

export const usersAPI = {
  getCreators: (params) => api.get('/users/creators', { params }),
  getBrands: (params) => api.get('/users/brands', { params }),
  getProfile: (id) => api.get(`/users/${id}/profile`),
  updateProfile: (data) => api.put('/users/profile', data),
  registerFCMToken: (token) => api.post('/users/fcm-token', { token }),
};

export const matchesAPI = {
  getMatches: (params) => api.get('/matches', { params }),
  refreshMatches: () => api.post('/matches/refresh'),
  respondToMatch: (id, action) => api.post(`/matches/${id}/respond`, { action }),
  sendRequest: (targetUserId) => api.post('/matches/request', { targetUserId }),
};

export const dealsAPI = {
  getDeals: (params) => api.get('/deals', { params }),
  getDeal: (id) => api.get(`/deals/${id}`),
  createDeal: (data) => api.post('/deals', data),
  updateDealStatus: (id, status, note) => api.put(`/deals/${id}/status`, { status, note }),
  getEarnings: () => api.get('/deals/earnings'),
  getAnalytics: () => api.get('/deals/analytics'),
};

export const paymentsAPI = {
  createSubscription: (paymentMethodId) => api.post('/payments/create-subscription', { paymentMethodId }),
  cancelSubscription: () => api.post('/payments/cancel-subscription'),
  getSubscriptionStatus: () => api.get('/payments/subscription-status'),
};

export const disputesAPI = {
  createDispute: (data) => api.post('/disputes', data),
  getDisputes: () => api.get('/disputes'),
  getDispute: (id) => api.get(`/disputes/${id}`),
};

export const ratingsAPI = {
  createRating: (data) => api.post('/ratings', data),
  getUserRatings: (userId) => api.get(`/ratings/user/${userId}`),
};

export const messagesAPI = {
  getRooms: () => api.get('/messages/rooms'),
  authorizeRoom: (roomId) => api.get(`/messages/rooms/${roomId}/authorize`),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  suspendUser: (id) => api.put(`/admin/users/${id}/suspend`),
  unsuspendUser: (id) => api.put(`/admin/users/${id}/unsuspend`),
  getDisputes: (params) => api.get('/admin/disputes', { params }),
  resolveDispute: (id, data) => api.put(`/admin/disputes/${id}/resolve`, data),
  getDeals: (params) => api.get('/admin/deals', { params }),
};

export default api;
