import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/lib/axiosBaseQuery';
import type { CurrencyCode } from '@/lib/currency';
import type { Order } from './types';

export interface PlaceOrderArgs {
  name: string;
  phone: string;
  city: string;
  address: string;
  currency: CurrencyCode;
  items: { bookId: number; qty: number }[];
}

export const ordersApi = createApi({
  reducerPath: 'ordersApi',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['Order'],
  endpoints: (builder) => ({
    placeOrder: builder.mutation<{ order: Order }, PlaceOrderArgs>({
      query: (body) => ({ url: '/orders', method: 'POST', data: body }),
      invalidatesTags: [{ type: 'Order', id: 'LIST' }],
    }),
    myOrders: builder.query<{ orders: Order[] }, void>({
      query: () => ({ url: '/orders' }),
      providesTags: [{ type: 'Order', id: 'LIST' }],
    }),
  }),
});

export const { usePlaceOrderMutation, useMyOrdersQuery } = ordersApi;
