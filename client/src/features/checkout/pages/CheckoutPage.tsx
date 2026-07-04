import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Input, TextArea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { checkoutSchema } from '@/lib/validationSchemas';
import type { CheckoutFormValues } from '@/lib/validationSchemas';
import { formatMoney, defaultGatewayFor } from '@/lib/currency';
import type { CurrencyCode } from '@/lib/currency';
import { useListBooksQuery } from '@/features/books/booksApi';
import { clearCart } from '@/features/cart/cartSlice';
import { usePlaceOrderMutation } from '../ordersApi';
import { CurrencySwitcher } from '../components/CurrencySwitcher';
import { StripeCheckout } from '../gateways/StripeCheckout';
import { IyzicoCheckout } from '../gateways/IyzicoCheckout';
import { PayPalCheckout } from '../gateways/PayPalCheckout';
import type { Order } from '../types';

type Gateway = 'stripe' | 'iyzico' | 'paypal';

export default function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const cartLines = useAppSelector((s) => s.cart.items);
  const { data: booksData } = useListBooksQuery({ pageSize: 500 });
  const [placeOrder, { isLoading: isPlacingOrder }] = usePlaceOrderMutation();

  const [currency, setCurrency] = useState<CurrencyCode>('TRY');
  const [gateway, setGateway] = useState<Gateway>('iyzico');
  const [order, setOrder] = useState<Order | null>(null);
  const [placeError, setPlaceError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({ resolver: yupResolver(checkoutSchema) });

  const summaryLines = useMemo(
    () =>
      cartLines
        .map((line) => {
          const book = booksData?.books.find((b) => b.id === line.bookId);
          return book ? { ...line, book } : null;
        })
        .filter((l): l is { bookId: number; qty: number; book: NonNullable<typeof booksData>['books'][number] } => Boolean(l)),
    [cartLines, booksData],
  );
  const total = summaryLines.reduce((sum, l) => sum + l.book.price * l.qty, 0);

  function handleCurrencyChange(next: CurrencyCode) {
    setCurrency(next);
    setGateway(defaultGatewayFor(next));
  }

  async function onSubmitShipping(values: CheckoutFormValues) {
    setPlaceError(null);
    try {
      const res = await placeOrder({
        ...values,
        currency,
        items: cartLines.map((l) => ({ bookId: l.bookId, qty: l.qty })),
      }).unwrap();
      setOrder(res.order);
    } catch (err) {
      setPlaceError((err as { data?: { message?: string } })?.data?.message || 'تعذر إنشاء الطلب');
    }
  }

  function handlePaid() {
    dispatch(clearCart());
    showToast('تم الدفع بنجاح');
    if (order) navigate(`/order-confirmation/${order.id}`);
  }

  if (summaryLines.length === 0 && !order) {
    return (
      <div className="mx-auto max-w-2xl px-8 py-20 text-center">
        <p className="text-[var(--surface-text)]">سلتك فارغة، أضف كتباً أولاً قبل إتمام الطلب.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-8 pb-18 pt-10">
      <h1 className="font-display mb-7 text-[30px] font-bold text-[var(--surface-text)]">إتمام الطلب</h1>

      <div className="grid grid-cols-1 items-start gap-7 sm:grid-cols-[1fr_300px]">
        <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-6.5">
          {!order ? (
            <form onSubmit={handleSubmit(onSubmitShipping)} className="flex flex-col gap-4">
              <Input label="الاسم الكامل" placeholder="مثال: أحمد الفارس" {...register('name')} error={errors.name?.message} />
              <Input label="رقم الهاتف" placeholder="05xx xxx xxxx" {...register('phone')} error={errors.phone?.message} />
              <Input label="المدينة" placeholder="مثال: إسطنبول" {...register('city')} error={errors.city?.message} />
              <TextArea label="العنوان التفصيلي" rows={3} placeholder="الحي، الشارع، رقم المبنى..." {...register('address')} error={errors.address?.message} />

              <div>
                <div className="mb-1.5 text-[13px] font-bold text-[var(--surface-text)]">العملة</div>
                <CurrencySwitcher value={currency} onChange={handleCurrencyChange} />
              </div>

              {placeError && <p className="text-sm font-semibold text-red-600">{placeError}</p>}
              <Button type="submit" variant="success" loading={isPlacingOrder} fullWidth>
                متابعة إلى الدفع
              </Button>
            </form>
          ) : (
            <div>
              <div className="mb-5 flex gap-2 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-bg)] p-1">
                {(['iyzico', 'stripe', 'paypal'] as Gateway[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGateway(g)}
                    className={clsx(
                      'flex-1 cursor-pointer rounded-lg py-2 text-sm font-bold capitalize transition-colors',
                      gateway === g ? 'bg-brand-500 text-white' : 'text-[var(--surface-muted)]',
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>

              {gateway === 'stripe' && <StripeCheckout orderId={order.id} onPaid={handlePaid} />}
              {gateway === 'iyzico' && <IyzicoCheckout orderId={order.id} />}
              {gateway === 'paypal' && <PayPalCheckout orderId={order.id} currency={currency} onPaid={handlePaid} />}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-6">
          <div className="mb-4 text-base font-extrabold text-[var(--surface-text)]">ملخص الطلب</div>
          {summaryLines.map((l) => (
            <div key={l.bookId} className="mb-2 flex justify-between text-[13px] text-[var(--surface-muted)]">
              <span>
                {l.book.title} × {l.qty}
              </span>
              <span>{formatMoney(l.book.price * l.qty, currency)}</span>
            </div>
          ))}
          <div className="mt-3 flex justify-between border-t border-[var(--surface-border)] pt-3 font-extrabold text-[var(--surface-text)]">
            <span>الإجمالي</span>
            <span className="text-brand-500">{formatMoney(total, currency)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
