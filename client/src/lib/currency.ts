export type CurrencyCode = 'TRY' | 'USD' | 'EUR';

export const CURRENCIES: { code: CurrencyCode; label: string; symbol: string }[] = [
  { code: 'TRY', label: 'ليرة تركية', symbol: '₺' },
  { code: 'USD', label: 'دولار أمريكي', symbol: '$' },
  { code: 'EUR', label: 'يورو', symbol: '€' },
];

// Illustrative static rates (relative to TRY, the store's base currency).
// NOTE: for production, replace with a live FX-rate API/service — these are
// fixed snapshots and will drift from real market rates over time.
const RATE_FROM_TRY: Record<CurrencyCode, number> = {
  TRY: 1,
  USD: 0.029,
  EUR: 0.027,
};

export function convertFromTRY(amountInTRY: number, target: CurrencyCode): number {
  return amountInTRY * RATE_FROM_TRY[target];
}

export function formatMoney(amountInTRY: number, currency: CurrencyCode): string {
  const converted = convertFromTRY(amountInTRY, currency);
  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol ?? '';
  const formatted = converted.toLocaleString('ar-EG', {
    minimumFractionDigits: currency === 'TRY' ? 0 : 2,
    maximumFractionDigits: currency === 'TRY' ? 0 : 2,
  });
  return currency === 'TRY' ? `${formatted} ${symbol}` : `${symbol}${formatted}`;
}

// TRY (via iyzico-style local checkout) is the natural default for the
// Turkish market; USD/EUR steer international shoppers toward Stripe/PayPal.
export function defaultGatewayFor(currency: CurrencyCode): 'iyzico' | 'stripe' {
  return currency === 'TRY' ? 'iyzico' : 'stripe';
}
