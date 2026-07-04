import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/lib/axiosBaseQuery';
import type { Book } from './types';

export interface BooksQueryArgs {
  search?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['Book'],
  endpoints: (builder) => ({
    listBooks: builder.query<{ books: Book[]; total: number }, BooksQueryArgs | void>({
      query: (args) => ({ url: '/books', params: args ?? {} }),
      providesTags: (result) =>
        result
          ? [...result.books.map((b) => ({ type: 'Book' as const, id: b.id })), { type: 'Book' as const, id: 'LIST' }]
          : [{ type: 'Book' as const, id: 'LIST' }],
    }),
    getBook: builder.query<{ book: Book }, number>({
      query: (id) => ({ url: `/books/${id}` }),
      providesTags: (_result, _err, id) => [{ type: 'Book', id }],
    }),
  }),
});

export const { useListBooksQuery, useGetBookQuery } = booksApi;
