import {
  AxiosError,
  AxiosHeaders,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  create
} from 'axios';
import { env } from '@/config/env';

const ACCESS_TOKEN_KEY = 'access_token';
const AUTH_LOGIN_PATH = '/auth/sign-in';

type AuthTokens = {
  accessToken: string;
};

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  hasRetried?: boolean;
};

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
};

const storage = {
  get(key: string) {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(key);
  },
  set(key: string, value: string) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(key, value);
  },
  remove(key: string) {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(key);
  }
};

export function getAccessToken() {
  return storage.get(ACCESS_TOKEN_KEY);
}

export function setAuthTokens(tokens: AuthTokens) {
  storage.set(ACCESS_TOKEN_KEY, tokens.accessToken);
}

export function clearAuthTokens() {
  storage.remove(ACCESS_TOKEN_KEY);
}

function redirectToLogin() {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === AUTH_LOGIN_PATH) return;
  window.location.assign(AUTH_LOGIN_PATH);
}

export const api = create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set('Authorization', `Bearer ${token}`);
    config.headers = headers;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const originalRequest = error.config as RetriableRequestConfig | undefined;

    if (status !== 401 || !originalRequest || originalRequest.hasRetried) {
      return Promise.reject(error);
    }

    originalRequest.hasRetried = true;
    clearAuthTokens();
    redirectToLogin();
    return Promise.reject(error);
  }
);

function unwrapApiEnvelope<T>(payload: T | ApiEnvelope<T>): T {
  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    return (payload as ApiEnvelope<T>).data;
  }

  return payload as T;
}

export async function apiClient<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await api.request<T | ApiEnvelope<T>>(config);
  return unwrapApiEnvelope<T>(response.data);
}
