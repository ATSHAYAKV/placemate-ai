import { getToday } from '../utils/dates.js';
import { api } from './api.js';

export const fetchDashboard = () => api.get('/dashboard', { params: { today: getToday() } }).then((res) => res.data);
