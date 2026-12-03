import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const TOKEN_STORAGE_KEY = 'careeros_session_token';

let inMemoryAccessToken = (() => {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY) || null;
  } catch {
    return null;
  }
})();

export function setInMemoryAuthToken(token) {
  inMemoryAccessToken = token || null;
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function getInMemoryAuthToken() {
  return inMemoryAccessToken;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (inMemoryAccessToken) {
      config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error?.response?.data;
    const normalizedMessage =
      data?.message ||
      error?.message ||
      'Unable to reach CareerOS backend service.';
    const wrapped = new Error(normalizedMessage);
    wrapped.status = error?.response?.status;
    wrapped.fieldErrors = data?.fieldErrors || null;
    return Promise.reject(wrapped);
  }
);
