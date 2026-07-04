import { useState } from 'react';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import type { CurrencyCode } from '@/lib/currency';
import { useCapturePaypalOrderMutation, useCreatePaypalOrderMutation } from '../paymentsApi';
import { GatewayNotConfigured } from './GatewayNotConfigured';

const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID || '';

export function PayPalCheckout({
  orderId,
  currency,
  onPaid,
}: {
  orderId: string;
  currency: CurrencyCode;
  onPaid: () => void;
}) {
  const [createPaypalOrder] = useCreatePaypalOrderMutation();
  const [capturePaypalOrder] = useCapturePaypalOrderMutation();
  const [error, setError] = useState<string | null>(null);

  if (!clientId) return <GatewayNotConfigured gateway="PayPal" />;

  return (
    <PayPalScriptProvider options={{ clientId, currency }}>
      {error && <p className="mb-3 text-sm font-semibold text-red-600">{error}</p>}
      <PayPalButtons
        style={{ layout: 'vertical' }}
        createOrder={async () => {
          const res = await createPaypalOrder({ orderId }).unwrap();
          if (!('paypalOrderId' in res)) {
            setError('بوابة PayPal غير مُفعّلة بعد');
            throw new Error('PayPal not configured');
          }
          return res.paypalOrderId;
        }}
        onApprove={async (data) => {
          await capturePaypalOrder({ paypalOrderId: data.orderID, orderId }).unwrap();
          onPaid();
        }}
        onError={() => setError('فشلت عملية الدفع عبر PayPal')}
      />
    </PayPalScriptProvider>
  );
}
