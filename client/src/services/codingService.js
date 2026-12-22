import { api } from './api.js';

export const fetchCodingProgress = () => api.get('/coding').then((res) => res.data);

// Saving also fetches the data. `warning` is set if GitHub could not provide it.
export const saveGithub = (profile) => api.put('/coding/github', { profile }).then((res) => res.data);
export const refreshGithub = () => api.post('/coding/github/refresh');
export const removeGithub = () => api.delete('/coding/github');

export const saveLeetcode = (data) => api.put('/coding/leetcode', data);
export const removeLeetcode = () => api.delete('/coding/leetcode');
