import { getToday } from '../utils/dates.js';
import { api } from './api.js';

// Every request carries the user's own date, so "today" is right in any time zone.
const withToday = (data) => ({ ...data, today: getToday() });
const read = (path) => api.get(`/habits${path}`, { params: withToday() }).then((res) => res.data);

export const listHabits = () => read('').then((data) => data.items);
export const fetchHabit = (id) => read(`/${id}`).then((data) => data.habit);
export const createHabit = (data) => api.post('/habits', withToday(data));
export const updateHabit = (id, data) => api.put(`/habits/${id}`, withToday(data));
export const updateHabitStatus = (id, status) => api.patch(`/habits/${id}/status`, withToday({ status }));
export const deleteHabit = (id) => api.delete(`/habits/${id}`);

export const saveRecord = (id, date, data) => api.put(`/habits/${id}/records/${date}`, withToday(data));
export const deleteRecord = (id, date) => api.delete(`/habits/${id}/records/${date}`);

export const fetchDay = (date) => read(`/day/${date}`);
export const fetchWeek = (date) => read(`/week/${date}`);
export const fetchMonth = (month) => read(`/month/${month}`);
export const fetchHabitStats = () => read('/stats');
export const saveStudyGoal = (minutes) => api.put('/habits/goal', withToday({ minutes }));
