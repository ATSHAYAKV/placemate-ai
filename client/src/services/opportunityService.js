import { api } from './api.js';

const getOpportunity = (res) => res.data.opportunity;

export const listOpportunities = (params) => api.get('/opportunities', { params }).then((res) => res.data);
export const listOpportunityOptions = () => api.get('/opportunities/options').then((res) => res.data.items);
export const fetchOpportunity = (id) => api.get(`/opportunities/${id}`).then(getOpportunity);
export const createOpportunity = (data) => api.post('/opportunities', data).then(getOpportunity);
export const updateOpportunity = (id, data) => api.put(`/opportunities/${id}`, data).then(getOpportunity);
export const setBookmark = (id, bookmarked) =>
  api.patch(`/opportunities/${id}/bookmark`, { bookmarked }).then(getOpportunity);
export const deleteOpportunity = (id) => api.delete(`/opportunities/${id}`);
