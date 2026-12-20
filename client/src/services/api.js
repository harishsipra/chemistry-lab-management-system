import axios from 'axios';
import { demoAdapter, isDemoMode } from './demoAdapter';

const getBaseUrl = () => {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    const clean = configured.replace(/\/+$/, '');
    return clean.endsWith('/api') ? clean : `${clean}/api`;
  }
  if (typeof window !== 'undefined') {
    if (window.location.port === '5173') {
      return `http://${window.location.hostname}:5000/api`;
    }
    return '/api';
  }
  return 'http://localhost:5000/api';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json'
  },
  ...(isDemoMode() ? { adapter: demoAdapter } : {})
});

// Intercept requests and attach JWT if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('chem_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept responses for auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const requestUrl = error.config?.url || '';
      const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');
      const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      const isAuthPage = currentPath === `${base}/login` || currentPath === `${base}/register` || currentPath === '/login' || currentPath === '/register';

      // Only redirect on session token expiration, never on wrong password during login
      if (!isAuthAttempt && !isAuthPage && localStorage.getItem('chem_token')) {
        localStorage.removeItem('chem_token');
        localStorage.removeItem('chem_user');
        window.location.href = `${base}/login?expired=true`;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
