import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const getAuthToken = (): string | null => {
  return localStorage.getItem('accessToken');
};

const getRefreshToken = (): string | null => {
  return localStorage.getItem('refreshToken');
};

const setAuthToken = (token: string): void => {
  localStorage.setItem('accessToken', token);
};

const setRefreshToken = (token: string): void => {
  localStorage.setItem('refreshToken', token);
};

const clearTokens = (): void => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

export const clearAuthStorage = clearTokens;

const authClient = axios.create({
  baseURL: import.meta.env.REACT_APP_AUTH_SERVICE_URL || 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
  },
});

const tasksClient = axios.create({
  baseURL: import.meta.env.REACT_APP_TASKS_SERVICE_URL || 'http://localhost:3002',
  headers: {
    'Content-Type': 'application/json',
  },
});

const attachAuthToken = (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

authClient.interceptors.request.use(attachAuthToken);
tasksClient.interceptors.request.use(attachAuthToken);

const handleAuthError = async (error: AxiosError): Promise<never> => {
  const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

  if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;

    const refreshTokenValue = getRefreshToken();

    if (refreshTokenValue) {
      try {
        const response = await authClient.post('/auth/refresh', {
          refreshToken: refreshTokenValue,
        });

        const { accessToken, refreshToken } = response.data.data;
        setAuthToken(accessToken);
        setRefreshToken(refreshToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        return authClient(originalRequest);
      } catch (refreshError) {
        clearTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
  }

  return Promise.reject(error);
};

authClient.interceptors.response.use(
  (response) => response,
  handleAuthError,
);

tasksClient.interceptors.response.use(
  (response) => response,
  handleAuthError,
);

export { authClient, tasksClient };

