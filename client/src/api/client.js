import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem('eventsphere_token', token);
  } else {
    delete api.defaults.headers.common.Authorization;
    localStorage.removeItem('eventsphere_token');
  }
}

const existing = localStorage.getItem('eventsphere_token');
if (existing) setAuthToken(existing);

export async function fetchMe() {
  const { data } = await api.get('/auth/me');
  return data.user;
}
