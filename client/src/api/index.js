import http from './client.js';

const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

export const authApi = {
  register: (body) => http.post('/auth/register', body),
  login: (body) => http.post('/auth/login', body),
  logout: () => http.post('/auth/logout'),
  me: () => http.get('/auth/me'),
};

export const awardsApi = {
  list: (params) => http.get('/awards', { params: clean(params) }),
  get: (slug) => http.get(`/awards/${slug}`),
};

export const nominationsApi = {
  create: (body) => http.post('/nominations', body),
  mine: (params) => http.get('/nominations/me', { params: clean(params) }),
};

export const adminApi = {
  dashboard: () => http.get('/admin/dashboard'),
  nominations: (params) => http.get('/admin/nominations', { params: clean(params) }),
  nomination: (id) => http.get(`/admin/nominations/${id}`),
  updateStatus: (id, body) => http.patch(`/admin/nominations/${id}/status`, body),
  awards: (params) => http.get('/admin/awards', { params: clean(params) }),
  createAward: (body) => http.post('/admin/awards', body),
  updateAward: (id, body) => http.patch(`/admin/awards/${id}`, body),
  users: (params) => http.get('/admin/users', { params: clean(params) }),
  user: (id) => http.get(`/admin/users/${id}`),
};
