import { api } from './api.js';

export const registerRequest = (details) => api.post('/auth/register', details).then((res) => res.data);
export const loginRequest = (details) => api.post('/auth/login', details).then((res) => res.data);
export const currentUserRequest = () => api.get('/auth/me').then((res) => res.data.user);
