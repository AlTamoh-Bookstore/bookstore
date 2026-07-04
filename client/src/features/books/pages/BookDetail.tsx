import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { useToast } from '@/components/ui/ToastProvider';
import { Button } from '@/components/ui/Button';
import { PageSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { addToCart } from '@/features/cart/cartSlice';
import { formatMoney } from '@/lib/currency';
import { useGetBookQuery } from '../booksApi';
import { accentFor } from '../categoryAccent';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const [qty, setQty] = useState(1);

  const { data, isLoading } = useGetBookQuery(Number(id));

  if (isLoading) return <PageSkeleton />;
  if (!data?.book) return <EmptyState icon="📕" title="الكتاب غير موجود" />;

  const book = data.book;
  const accent = accentFor(book.category);

  function addWithQty() {
    dispatch(addToCart({ bookId: book.id, qty }));
    showToast('تمت الإضافة إلى السلة');
  }

  function buyNow() {
    addWithQty();
    navigate('/cart');
  }

  return (
    <div className="mx-auto max-w-4xl px-8 pb-18 pt-9" data-screen-label="تفاصيل الكتاب">
      <Link to="/store" className="mb-6 flex items-center gap-1.5 text-sm font-semibold text-[var(--surface-muted)]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        العودة للمتجر
      </Link>

      <div className="grid grid-cols-1 gap-11 sm:grid-cols-[340px_1fr]">
        <div
          className="flex aspect-3/4 flex-col items-center justify-center rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] bg-cover bg-center"
          style={{
            backgroundImage: book.coverUrl
              ? `url(${book.coverUrl})`
              : `repeating-linear-gradient(135deg, ${accent.stripe}22 0, ${accent.stripe}22 10px, transparent 10px, transparent 20px)`,
          }}
        >
          {!book.coverUrl && (
            <>
              <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke={accent.stripe} strokeWidth={1.6}>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              <div className="mt-2.5 font-mono text-[11px] tracking-wide" style={{ color: accent.stripe }}>
                غلاف الكتاب
              </div>
            </>
          )}
        </div>

        <div>
          <span
            className="mb-3.5 inline-block rounded-full px-3.5 py-1.25 text-xs font-bold"
            style={{ background: accent.badgeBg, color: accent.badgeText }}
          >
            {book.category}
          </span>
          <h1 className="font-display mb-2 text-[32px] font-bold text-[var(--surface-text)]">{book.title}</h1>
          <div className="mb-5 text-base text-[var(--surface-muted)]">بقلم {book.author}</div>
          <div className="mb-5 text-3xl font-black text-brand-500">{formatMoney(book.price, 'TRY')}</div>
          <p className="mb-6 max-w-130 text-[15px] leading-loose text-[var(--surface-text)]">{book.description}</p>
          <div className="mb-6 text-sm font-semibold text-[var(--surface-muted)]">
            {book.stock > 0 ? `متوفر — ${book.stock} نسخة في المخزون` : 'غير متوفر حالياً'}
          </div>

          <div className="mb-6 flex items-center gap-4">
            <div className="flex items-center overflow-hidden rounded-xl border border-[var(--surface-border)]">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="إنقاص الكمية"
                className="size-10 cursor-pointer border-none bg-[var(--surface-card)] text-lg text-[var(--surface-text)]"
              >
                −
              </button>
              <div className="w-11 text-center font-bold text-[var(--surface-text)]" aria-live="polite">
                {qty}
              </div>
              <button
                onClick={() => setQty((q) => q + 1)}
                aria-label="زيادة الكمية"
                className="size-10 cursor-pointer border-none bg-[var(--surface-card)] text-lg text-[var(--surface-text)]"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3.5">
            <Button variant="success" size="lg" onClick={addWithQty} disabled={book.stock === 0}>
              أضف إلى السلة
            </Button>
            <Button variant="primary" size="lg" onClick={buyNow} disabled={book.stock === 0}>
              اشترِ الآن
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
