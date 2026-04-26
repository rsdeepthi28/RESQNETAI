import axios from 'axios';

const BASE = 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE });

// Attach token to every request
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('resqnet_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Auth
export const login    = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const getMe    = ()     => api.get('/auth/me');

// Damage
export const getDamageReports  = (params) => api.get('/damage', { params });
export const uploadDamage      = (form)   => api.post('/damage/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
export const validateReport    = (id, data) => api.patch(`/damage/${id}/validate`, data);
export const getReport         = (id)     => api.get(`/damage/${id}`);

// GIS
export const getMapData      = (params) => api.get('/gis/map-data', { params });
export const getRiskZones    = ()       => api.get('/gis/risk-zones');
export const getPriorityList = ()       => api.get('/gis/priority-list');

// Relief
export const getRequests     = (params) => api.get('/relief/requests', { params });
export const createRequest   = (data)   => api.post('/relief/request', data);
export const approveRequest  = (id)     => api.patch(`/relief/request/${id}/approve`);
export const dispatchRequest = (id, data) => api.patch(`/relief/request/${id}/dispatch`, data);
export const markDelivered   = (id)     => api.patch(`/relief/request/${id}/deliver`);
export const getInventory    = ()       => api.get('/relief/inventory');

export default api;
