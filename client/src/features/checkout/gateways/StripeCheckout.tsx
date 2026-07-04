import { useEffect, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/Button';
import { useConfirmStripePaymentMutation, useCreateStripeIntentMutation } from '../paymentsApi';
import { GatewayNotConfigured } from './GatewayNotConfigured';

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function PayForm({ orderId, onPaid }: { orderId: string; onPaid: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [confirmPayment] = useConfirmStripePaymentMutation();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError(null);

    const { error: stripeError } = await stripe.confirmPayment({ elements, redirect: 'if_required' });
    if (stripeError) {
      setError(stripeError.message || 'فشلت عملية الدفع');
      setSubmitting(false);
      return;
    }

    await confirmPayment({ orderId }).unwrap();
    onPaid();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <PaymentElement />
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
      <Button type="submit" loading={submitting} disabled={!stripe} fullWidth>
        ادفع الآن
      </Button>
    </form>
  );
}

export function StripeCheckout({ orderId, onPaid }: { orderId: string; onPaid: () => void }) {
  const [createIntent] = useCreateStripeIntentMutation();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);

  useEffect(() => {
    if (!publishableKey) {
      setNotConfigured(true);
      return;
    }
    createIntent({ orderId })
      .unwrap()
      .then((res) => {
        if ('clientSecret' in res) setClientSecret(res.clientSecret);
        else setNotConfigured(true);
      })
      .catch(() => setNotConfigured(true));
  }, [orderId, createIntent]);

  if (notConfigured) return <GatewayNotConfigured gateway="Stripe" />;
  if (!clientSecret || !stripePromise) {
    return <div className="skeleton h-40 rounded-xl" aria-busy="true" />;
  }

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <PayForm orderId={orderId} onPaid={onPaid} />
    </Elements>
  );
}
