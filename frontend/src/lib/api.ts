import axios from 'axios';
import { getAuthToken } from './supabase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_URL });

// Attach JWT to every request
api.interceptors.request.use(async (config) => {
  const token = await getAuthToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Analytics ────────────────────────────────
export const fetchAnalyticsOverview = () => api.get('/analytics/overview').then(r => r.data);

// ── Prediction ───────────────────────────────
export const predictSingle = (payload: object) => api.post('/predict', payload).then(r => r.data);

export const predictBatch = (file: File) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/predict/batch', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
};

// ── Marketing ────────────────────────────────
export const fetchCategories = () => api.get('/marketing/categories').then(r => r.data);

export const generateStrategy = (category: string, context?: string) =>
  api.post('/marketing/strategy', { category, context }).then(r => r.data);

// ── Chatbot ──────────────────────────────────
export const sendChatMessage = (message: string, history: object[]) =>
  api.post('/chat', { message, history }).then(r => r.data);

// ── Reports ──────────────────────────────────
export const fetchHighRiskCustomers = () => api.get('/reports/high-risk').then(r => r.data);

export default api;
