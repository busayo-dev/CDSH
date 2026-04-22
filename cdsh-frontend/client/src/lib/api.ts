import axios, { AxiosInstance, AxiosError } from 'axios';

// Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      const currentUser = localStorage.getItem('user');
      const userRole = currentUser ? JSON.parse(currentUser).role : null;
      const redirectUrl = userRole === 'admin' ? '/admin/login' : '/student/login';
      window.location.href = redirectUrl;
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  register: (email: string, password: string, full_name: string) =>
    apiClient.post('/auth/register', { email, password, full_name }),
  getProfile: () => apiClient.get('/auth/me'),
};

// Public Opportunities API (Guest)
export const publicOpportunitiesAPI = {
  getAll: (params?: any) => apiClient.get('/public/opportunities', { params }),
  getById: (id: number) => apiClient.get(`/public/opportunities/${id}`),
};

// Public Events API (Guest)
export const publicEventsAPI = {
  getAll: (params?: any) => apiClient.get('/public/events', { params }),
  getById: (id: number) => apiClient.get(`/public/events/${id}`),
};

// Student Profile API
export const studentProfileAPI = {
  getProfile: () => apiClient.get('/student/profile'),
  updateProfile: (data: any) => apiClient.put('/student/profile', data),
};

// Student Dashboard API
export const studentDashboardAPI = {
  getStats: () => apiClient.get('/student/dashboard/stats'),
  getRecentActivity: () => apiClient.get('/student/dashboard/recent-activity'),
};

// Student Applications API
export const studentApplicationsAPI = {
  getAll: () => apiClient.get('/student/applications'),
  getById: (id: number) => apiClient.get(`/student/applications/${id}`),
  apply: (opportunityId: number) => apiClient.post('/student/applications', { opportunity_id: opportunityId }),
  withdraw: (id: number) => apiClient.delete(`/student/applications/${id}`),
};

// Student Events API
export const studentEventsAPI = {
  getMyRegistrations: () => apiClient.get('/student/events/my-registrations'),
  register: (eventId: number) => apiClient.post('/student/events/register', { event_id: eventId }),
  unregister: (eventId: number) => apiClient.delete(`/student/events/unregister/${eventId}`),
};

// Student Achievements API
export const studentAchievementsAPI = {
  getAll: () => apiClient.get('/student/achievements'),
};

// Student Notifications API
export const studentNotificationsAPI = {
  getAll: () => apiClient.get('/student/notifications'),
  markAsRead: (id: number) => apiClient.put(`/student/notifications/${id}/read`),
  markAllAsRead: () => apiClient.put('/student/notifications/read-all'),
  getUnreadCount: () => apiClient.get('/student/notifications/unread-count'),
};

// Admin Users API
export const adminUsersAPI = {
  getAll: () => apiClient.get('/admin/users'),
  getById: (id: number) => apiClient.get(`/admin/users/${id}`),
  update: (id: number, data: any) => apiClient.put(`/admin/users/${id}`, data),
  delete: (id: number) => apiClient.delete(`/admin/users/${id}`),
};

// Admin Opportunities API
export const adminOpportunitiesAPI = {
  getAll: () => apiClient.get('/admin/opportunities'),
  getById: (id: number) => apiClient.get(`/admin/opportunities/${id}`),
  create: (data: any) => apiClient.post('/admin/opportunities', data),
  update: (id: number, data: any) => apiClient.put(`/admin/opportunities/${id}`, data),
  delete: (id: number) => apiClient.delete(`/admin/opportunities/${id}`),
};

// Admin Events API
export const adminEventsAPI = {
  getAll: () => apiClient.get('/admin/events'),
  getById: (id: number) => apiClient.get(`/admin/events/${id}`),
  create: (data: any) => apiClient.post('/admin/events', data),
  update: (id: number, data: any) => apiClient.put(`/admin/events/${id}`, data),
  delete: (id: number) => apiClient.delete(`/admin/events/${id}`),
};

// Admin Applications API
export const adminApplicationsAPI = {
  getAll: () => apiClient.get('/admin/applications'),
  updateStatus: (id: number, status: string) =>
    apiClient.put(`/admin/applications/${id}/status`, { status }),
  delete: (id: number) => apiClient.delete(`/admin/applications/${id}`),
};

// Admin Event Applications API
export const adminEventApplicationsAPI = {
  getAll: () => apiClient.get('/admin/event-applications'),
  getByEvent: (eventId: number) => apiClient.get(`/admin/event-applications/event/${eventId}`),
  updateStatus: (id: number, status: string) =>
    apiClient.put(`/admin/event-applications/${id}/status`, { status }),
  delete: (id: number) => apiClient.delete(`/admin/event-applications/${id}`),
};

// Admin Achievements API
export const adminAchievementsAPI = {
  getAll: () => apiClient.get('/admin/achievements'),
  getAssignableStudents: (params?: any) => apiClient.get('/admin/achievements/students', { params }),
  assignBulk: (data: { user_ids: number[]; achievement_ids: number[] }) =>
    apiClient.post('/admin/achievements/assign', data),
  create: (data: any) => apiClient.post('/admin/achievements', data),
  update: (id: number, data: any) => apiClient.put(`/admin/achievements/${id}`, data),
  delete: (id: number) => apiClient.delete(`/admin/achievements/${id}`),
};

// Admin Notifications API
export const adminNotificationsAPI = {
  broadcast: (title: string, message: string, type: string = 'info') =>
    apiClient.post('/admin/notifications/broadcast', { title, message, type }),
  sendToUser: (userId: number, title: string, message: string, type: string = 'info') =>
    apiClient.post(`/admin/notifications/user/${userId}`, { title, message, type }),
};

// Admin Dashboard API
export const adminDashboardAPI = {
  getStats: () => apiClient.get('/admin/dashboard/stats'),
};

export default apiClient;
