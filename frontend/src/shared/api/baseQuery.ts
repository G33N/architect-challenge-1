import { BaseQueryFn } from '@reduxjs/toolkit/query';
import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { clearAuthStorage } from './client';

interface CustomBaseQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: AxiosRequestConfig['data'];
  params?: AxiosRequestConfig['params'];
  headers?: AxiosRequestConfig['headers'];
}

const getAuthToken = (): string | null => {
  return localStorage.getItem('accessToken');
};

const getRefreshToken = (): string | null => {
  return localStorage.getItem('refreshToken');
};

const setAuthTokens = (accessToken: string, refreshToken: string): void => {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshTokenValue = getRefreshToken();
  if (!refreshTokenValue) {
    return null;
  }

  try {
    const authServiceUrl = import.meta.env.REACT_APP_AUTH_SERVICE_URL || 'http://localhost:3001';
    const response = await axios.post(
      `${authServiceUrl}/auth/refresh`,
      { refreshToken: refreshTokenValue }
    );

    if (response.data.success && response.data.data) {
      const { accessToken, refreshToken } = response.data.data;
      setAuthTokens(accessToken, refreshToken);
      return accessToken;
    }
    return null;
  } catch (error) {
    clearAuthStorage();
    return null;
  }
};

export const axiosBaseQuery =
  (baseUrl: string): BaseQueryFn<CustomBaseQueryArgs, unknown, unknown> =>
  async ({ url, method = 'GET', data, params, headers }) => {
    try {
      const token = getAuthToken();
      const result = await axios({
        url: baseUrl + url,
        method,
        data,
        params,
        headers: {
          ...headers,
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      });

      return { data: result.data };
    } catch (axiosError) {
      const error = axiosError as AxiosError;

      if (error.response?.status === 401) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          try {
            const retryResult = await axios({
              url: baseUrl + url,
              method,
              data,
              params,
              headers: {
                ...headers,
                Authorization: `Bearer ${newToken}`,
              },
            });
            return { data: retryResult.data };
          } catch (retryError) {
            clearAuthStorage();
            window.location.href = '/login';
          }
        } else {
          clearAuthStorage();
          window.location.href = '/login';
        }
      }

      const errorData = error.response?.data || { message: error.message };
      return {
        error: {
          status: error.response?.status,
          data: errorData,
        },
      };
    }
  };

