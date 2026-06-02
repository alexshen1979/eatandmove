import axios from 'axios';

const http = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token');
      window.location.hash = '#/login';
    }
    return Promise.reject(err);
  },
);

export const api = {
  admin: {
    login: (username: string, password: string) => http.post('/admin/admins/login', { username, password }),
  },
  dashboard: {
    get: () => http.get('/admin/dashboard'),
  },
  users: {
    list: () => http.get('/admin/users'),
  },
  orders: {
    list: () => http.get('/admin/orders'),
  },
  tasks: {
    list: () => http.get('/admin/tasks'),
    templates: () => http.get('/admin/task-templates'),
    createTemplate: (data: any) => http.post('/admin/task-templates', data),
    updateTemplate: (id: string, data: any) => http.put(`/admin/task-templates/${id}`, data),
    deleteTemplate: (id: string) => http.delete(`/admin/task-templates/${id}`),
  },
  rescue: {
    templates: () => http.get('/admin/rescue-templates'),
    updateTemplate: (id: string, data: any) => http.put(`/admin/rescue-templates/${id}`, data),
  },
  buddies: {
    list: () => http.get('/admin/buddies'),
    nudges: () => http.get('/admin/nudges'),
    reports: () => http.get('/admin/buddy-reports'),
  },
  checkins: {
    list: () => http.get('/admin/checkins'),
  },
  reminders: {
    list: () => http.get('/admin/reminders'),
    runCheck: () => http.post('/admin/reminders/run-check', {}),
  },
  config: {
    get: () => http.get('/admin/config'),
    update: (data: any) => http.put('/admin/config', data),
  },
};
