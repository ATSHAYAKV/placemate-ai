import axios from 'axios';

const TOKEN_KEY = 'placemate_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// In development, Vite forwards /api to the backend (see vite.config.js).
// If the backend is hosted on another address, set VITE_API_URL when building.
export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api/v1`,
  timeout: 15_000,
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turns any failed request into { status, message, fields } for the UI.
export function readApiError(error) {
  const details = error.response?.data?.error;
  return {
    status: error.response?.status,
    message: details?.message || 'Cannot reach the server. Check that the backend is running, then try again.',
    fields: details?.fields || {},
  };
}
