import { api } from './api.js';

export const updateProfile = (data) => api.put('/profile', data).then((res) => res.data.user);
