import { getToday } from '../utils/dates.js';
import { api } from './api.js';

// `today` tells the server which date to record when something is completed.
const getResource = (res) => res.data.resource;

export const listResources = (params) => api.get('/resources', { params }).then((res) => res.data);
export const listTopics = () => api.get('/resources/topics').then((res) => res.data.items);
export const fetchResource = (id) => api.get(`/resources/${id}`).then(getResource);
export const createResource = (data) => api.post('/resources', { ...data, today: getToday() }).then(getResource);
export const updateResource = (id, data) => api.put(`/resources/${id}`, { ...data, today: getToday() }).then(getResource);
export const updateResourceStatus = (id, status) =>
  api.patch(`/resources/${id}/status`, { status, today: getToday() }).then(getResource);
export const deleteResource = (id) => api.delete(`/resources/${id}`);
