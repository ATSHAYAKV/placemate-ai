import { api } from './api.js';

const getApplication = (res) => res.data.application;

export const listApplications = (params) => api.get('/applications', { params }).then((res) => res.data);
export const fetchApplication = (id) => api.get(`/applications/${id}`).then(getApplication);
export const createApplication = (data) => api.post('/applications', data).then(getApplication);
export const updateApplication = (id, data) => api.put(`/applications/${id}`, data).then(getApplication);
export const updateStatus = (id, status) => api.patch(`/applications/${id}/status`, { status }).then(getApplication);
export const deleteApplication = (id) => api.delete(`/applications/${id}`);

// Interview checklist. Each call returns the updated application.
export const addPrepItems = (id, items) => api.post(`/applications/${id}/prep`, { items }).then(getApplication);
export const setPrepItemDone = (id, itemId, done) =>
  api.patch(`/applications/${id}/prep/${itemId}`, { done }).then(getApplication);
export const removePrepItem = (id, itemId) => api.delete(`/applications/${id}/prep/${itemId}`).then(getApplication);
