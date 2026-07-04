import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { BookGridSkeleton } from '@/components/ui/Skeletons';
import { formatMoney } from '@/lib/currency';
import { useListBooksQuery } from '@/features/books/booksApi';
import { accentFor } from '@/features/books/categoryAccent';
import { decrementQty, incrementQty, removeFromCart } from '../cartSlice';

export default function CartPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const cartLines = useAppSelector((s) => s.cart.items);
  const { data, isLoading } = useListBooksQuery({ pageSize: 500 });

  if (isLoading) return <BookGridSkeleton />;

  const lines = cartLines
    .map((line) => {
      const book = data?.books.find((b) => b.id === line.bookId);
      if (!book) return null;
      return { ...line, book };
    })
    .filter((l): l is { bookId: number; qty: number; book: NonNullable<typeof data>['books'][number] } => Boolean(l));

  const subtotal = lines.reduce((sum, l) => sum + l.book.price * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= 200 ? 0 : 20;
  const total = subtotal + shipping;

  return (
    <div className="mx-auto max-w-4xl px-8 pb-18 pt-10" data-screen-label="السلة">
      <h1 className="font-display mb-7 text-[30px] font-bold text-[var(--surface-text)]">سلة المشتريات</h1>

      {lines.length === 0 ? (
        <EmptyState
          icon="🛒"
          title="سلتك فارغة"
          description="أضف بعض الكتب لتبدأ رحلتك"
          action={
            <Link to="/store">
              <Button>تصفح الكتب</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-7 sm:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-3.5">
            {lines.map(({ bookId, qty, book }) => {
              const accent = accentFor(book.category);
              return (
                <div key={bookId} className="flex items-center gap-4 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4">
                  <div
                    className="flex h-17.5 w-14 shrink-0 items-center justify-center rounded-lg bg-cover bg-center"
                    style={{
                      backgroundImage: book.coverUrl
                        ? `url(${book.coverUrl})`
                        : `repeating-linear-gradient(135deg, ${accent.stripe}22 0, ${accent.stripe}22 8px, transparent 8px, transparent 16px)`,
                      backgroundColor: 'var(--surface-bg)',
                    }}
                  >
                    {!book.coverUrl && (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={accent.stripe} strokeWidth={2}>
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-extrabold text-[var(--surface-text)]">{book.title}</div>
                    <div className="text-[13px] text-[var(--surface-muted)]">{book.author}</div>
                    <div className="mt-1 text-sm font-extrabold text-brand-500">{formatMoney(book.price, 'TRY')}</div>
                  </div>
                  <div className="flex items-center overflow-hidden rounded-[10px] border border-[var(--surface-border)]">
                    <button onClick={() => dispatch(decrementQty(bookId))} aria-label="إنقاص الكمية" className="size-8 cursor-pointer border-none bg-[var(--surface-card)] text-[var(--surface-text)]">
                      −
                    </button>
                    <div className="w-8.5 text-center text-sm font-bold text-[var(--surface-text)]">{qty}</div>
                    <button onClick={() => dispatch(incrementQty(bookId))} aria-label="زيادة الكمية" className="size-8 cursor-pointer border-none bg-[var(--surface-card)] text-[var(--surface-text)]">
                      +
                    </button>
                  </div>
                  <button onClick={() => dispatch(removeFromCart(bookId))} aria-label={`إزالة ${book.title} من السلة`} className="cursor-pointer border-none bg-transparent p-2 text-red-600">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="sticky top-22.5 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-6">
            <div className="mb-4.5 text-[17px] font-extrabold text-[var(--surface-text)]">ملخص الطلب</div>
            <div className="mb-2.5 flex justify-between text-sm text-[var(--surface-muted)]">
              <span>المجموع الفرعي</span>
              <span>{formatMoney(subtotal, 'TRY')}</span>
            </div>
            <div className="mb-3.5 flex justify-between text-sm text-[var(--surface-muted)]">
              <span>التوصيل</span>
              <span>{shipping === 0 ? 'مجاني' : formatMoney(shipping, 'TRY')}</span>
            </div>
            <div className="mb-5 flex justify-between border-t border-[var(--surface-border)] pt-3.5 text-[17px] font-extrabold text-[var(--surface-text)]">
              <span>الإجمالي</span>
              <span className="text-brand-500">{formatMoney(total, 'TRY')}</span>
            </div>
            <Button fullWidth onClick={() => navigate('/checkout')}>
              إتمام الطلب
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
