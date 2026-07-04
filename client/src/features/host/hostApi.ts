import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/lib/axiosBaseQuery';
import { apiClient } from '@/lib/axiosClient';
import type { Book } from '@/features/books/types';
import type { Order } from '@/features/checkout/types';
import type { BooksQueryArgs } from '@/features/books/booksApi';

export interface UpsertBookArgs {
  formData: FormData;
  onUploadProgress?: (percent: number) => void;
}

export const hostApi = createApi({
  reducerPath: 'hostApi',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['HostBook', 'HostOrder'],
  endpoints: (builder) => ({
    listHostBooks: builder.query<{ books: Book[]; total: number }, BooksQueryArgs | void>({
      query: (args) => ({ url: '/host/books', params: args ?? {} }),
      providesTags: (result) =>
        result
          ? [...result.books.map((b) => ({ type: 'HostBook' as const, id: b.id })), { type: 'HostBook' as const, id: 'LIST' }]
          : [{ type: 'HostBook' as const, id: 'LIST' }],
    }),
    createHostBook: builder.mutation<{ book: Book }, UpsertBookArgs>({
      queryFn: async ({ formData, onUploadProgress }) => {
        try {
          const res = await apiClient.post('/host/books', formData, {
            onUploadProgress: (evt) => {
              if (onUploadProgress && evt.total) onUploadProgress(Math.round((evt.loaded * 100) / evt.total));
            },
          });
          return { data: res.data };
        } catch (error) {
          return { error: { message: (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'فشل رفع الكتاب' } };
        }
      },
      invalidatesTags: [{ type: 'HostBook', id: 'LIST' }],
    }),
    updateHostBook: builder.mutation<{ book: Book }, { id: number } & UpsertBookArgs>({
      queryFn: async ({ id, formData, onUploadProgress }) => {
        try {
          const res = await apiClient.put(`/host/books/${id}`, formData, {
            onUploadProgress: (evt) => {
              if (onUploadProgress && evt.total) onUploadProgress(Math.round((evt.loaded * 100) / evt.total));
            },
          });
          return { data: res.data };
        } catch (error) {
          return { error: { message: (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'فشل تحديث الكتاب' } };
        }
      },
      invalidatesTags: (_result, _err, { id }) => [{ type: 'HostBook', id }, { type: 'HostBook', id: 'LIST' }],
    }),
    deleteHostBook: builder.mutation<void, number>({
      query: (id) => ({ url: `/host/books/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'HostBook', id: 'LIST' }],
    }),
    listHostOrders: builder.query<{ orders: Order[] }, void>({
      query: () => ({ url: '/host/orders' }),
      providesTags: [{ type: 'HostOrder', id: 'LIST' }],
    }),
    updateOrderStatus: builder.mutation<{ order: Order }, { id: string; status: string }>({
      query: ({ id, status }) => ({ url: `/host/orders/${id}/status`, method: 'PATCH', data: { status } }),
      invalidatesTags: [{ type: 'HostOrder', id: 'LIST' }],
    }),
  }),
});

export const {
  useListHostBooksQuery,
  useCreateHostBookMutation,
  useUpdateHostBookMutation,
  useDeleteHostBookMutation,
  useListHostOrdersQuery,
  useUpdateOrderStatusMutation,
} = hostApi;
