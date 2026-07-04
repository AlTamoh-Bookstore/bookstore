import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/lib/axiosBaseQuery';
import type { Order } from './types';

interface NotConfigured {
  configured: false;
  message: string;
}

export const paymentsApi = createApi({
  reducerPath: 'paymentsApi',
  baseQuery: axiosBaseQuery(),
  endpoints: (builder) => ({
    createStripeIntent: builder.mutation<{ clientSecret: string; configured: true } | NotConfigured, { orderId: string }>({
      query: (body) => ({ url: '/payments/stripe/intent', method: 'POST', data: body }),
    }),
    confirmStripePayment: builder.mutation<{ order: Order }, { orderId: string }>({
      query: (body) => ({ url: '/payments/stripe/confirm', method: 'POST', data: body }),
    }),
    createIyzicoCheckout: builder.mutation<
      { checkoutFormContent: string; token: string; configured: true } | NotConfigured,
      { orderId: string }
    >({
      query: (body) => ({ url: '/payments/iyzico/checkout', method: 'POST', data: body }),
    }),
    createPaypalOrder: builder.mutation<{ paypalOrderId: string; configured: true } | NotConfigured, { orderId: string }>({
      query: (body) => ({ url: '/payments/paypal/create-order', method: 'POST', data: body }),
    }),
    capturePaypalOrder: builder.mutation<{ order: Order }, { paypalOrderId: string; orderId: string }>({
      query: ({ paypalOrderId, orderId }) => ({
        url: `/payments/paypal/capture/${paypalOrderId}`,
        method: 'POST',
        data: { orderId },
      }),
    }),
  }),
});

export const {
  useCreateStripeIntentMutation,
  useConfirmStripePaymentMutation,
  useCreateIyzicoCheckoutMutation,
  useCreatePaypalOrderMutation,
  useCapturePaypalOrderMutation,
} = paymentsApi;
