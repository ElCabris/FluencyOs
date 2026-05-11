import axios, { type AxiosInstance, type AxiosError } from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
  });

  client.interceptors.request.use(
    (config) => {
      const token = getAccessToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    },
    (error) => Promise.reject(error),
  );

  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as any;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          const refreshed = await refreshAccessToken();
          if (refreshed) {
            originalRequest.headers.Authorization = `Bearer ${getAccessToken()}`;
            return client(originalRequest);
          }
        } catch {
          clearTokens();
          window.location.href = '/auth/login';
        }
      }

      return Promise.reject(error);
    },
  );

  return client;
}

export const apiClient = createApiClient();

// Token management
function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem('access_token');
}

function clearTokens(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem('access_token');
}

async function refreshAccessToken(): Promise<boolean> {
  try {
    const response = await axios.post(
      `${BASE_URL}/auth/refresh`,
      {},
      { withCredentials: true },
    );
    const { accessToken } = response.data.data;
    sessionStorage.setItem('access_token', accessToken);
    return true;
  } catch {
    return false;
  }
}

export function setAccessToken(token: string): void {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('access_token', token);
  }
}
