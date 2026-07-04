import type { BaseQueryFn } from '@reduxjs/toolkit/query/react';
import type { AxiosError, AxiosRequestConfig } from 'axios';
import { apiClient } from './axiosClient';

export type AxiosBaseQueryArgs = {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: AxiosRequestConfig['data'];
  params?: AxiosRequestConfig['params'];
  headers?: AxiosRequestConfig['headers'];
};

export const axiosBaseQuery = (): BaseQueryFn<AxiosBaseQueryArgs, unknown, { status?: number; message: string }> =>
  async ({ url, method = 'GET', data, params, headers }) => {
    try {
      const result = await apiClient({ url, method, data, params, headers });
      return { data: result.data };
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      return {
        error: {
          status: err.response?.status,
          message: err.response?.data?.message || err.message || 'حدث خطأ غير متوقع',
        },
      };
    }
  };
