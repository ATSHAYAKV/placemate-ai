import { getToday } from '../utils/dates.js';
import { api } from './api.js';

export const fetchInterviewPrep = () => api.get('/interview-prep', { params: { today: getToday() } }).then((res) => res.data);
export const createAnswer = (data) => api.post('/interview-prep/answers', data);
export const updateAnswer = (id, data) => api.put(`/interview-prep/answers/${id}`, data);
export const deleteAnswer = (id) => api.delete(`/interview-prep/answers/${id}`);
