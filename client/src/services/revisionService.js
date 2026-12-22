import { getToday } from '../utils/dates.js';
import { api } from './api.js';

// `today` decides what is overdue, and is recorded when a topic is revised.
const getRevision = (res) => res.data.revision;

export const listRevisions = (params) =>
  api.get('/revisions', { params: { ...params, today: getToday() } }).then((res) => res.data);
export const listSubjects = () => api.get('/revisions/subjects').then((res) => res.data.items);
export const listTopicNames = () => api.get('/revisions/topics').then((res) => res.data.items);
export const createRevisions = (data) => api.post('/revisions/bulk', data).then((res) => res.data);
export const fetchRevision = (id) => api.get(`/revisions/${id}`).then(getRevision);
export const createRevision = (data) => api.post('/revisions', { ...data, today: getToday() }).then(getRevision);
export const updateRevision = (id, data) => api.put(`/revisions/${id}`, { ...data, today: getToday() }).then(getRevision);
export const updateRevisionStatus = (id, status) =>
  api.patch(`/revisions/${id}/status`, { status, today: getToday() }).then(getRevision);
export const rescheduleRevision = (id, revisionDate) =>
  api.patch(`/revisions/${id}/date`, { revisionDate }).then(getRevision);
export const deleteRevision = (id) => api.delete(`/revisions/${id}`);
