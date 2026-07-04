import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/lib/axiosBaseQuery';
import type { AuthSession, Role } from './types';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: axiosBaseQuery(),
  endpoints: (builder) => ({
    register: builder.mutation<AuthSession, { name: string; email: string; password: string; role: Role }>({
      query: (body) => ({ url: '/auth/register', method: 'POST', data: body }),
    }),
    login: builder.mutation<AuthSession, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', data: body }),
    }),
    logout: builder.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    me: builder.query<{ user: AuthSession['user'] }, void>({
      query: () => ({ url: '/auth/me' }),
    }),
    forgotPassword: builder.mutation<{ message: string }, { email: string }>({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', data: body }),
    }),
    resetPassword: builder.mutation<{ message: string }, { token: string; password: string }>({
      query: ({ token, password }) => ({ url: `/auth/reset-password/${token}`, method: 'POST', data: { password } }),
    }),
    verifyEmail: builder.mutation<{ message: string }, { token: string }>({
      query: ({ token }) => ({ url: `/auth/verify-email/${token}`, method: 'GET' }),
    }),
    socialGoogle: builder.mutation<AuthSession, { credential: string; role?: Role }>({
      query: (body) => ({ url: '/auth/social/google', method: 'POST', data: body }),
    }),
    socialFacebook: builder.mutation<AuthSession, { accessToken: string; role?: Role }>({
      query: (body) => ({ url: '/auth/social/facebook', method: 'POST', data: body }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyEmailMutation,
  useSocialGoogleMutation,
  useSocialFacebookMutation,
} = authApi;
