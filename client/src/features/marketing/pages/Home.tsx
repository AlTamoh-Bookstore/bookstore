import { Link } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { useToast } from '@/components/ui/ToastProvider';
import { BookGridSkeleton } from '@/components/ui/Skeletons';
import { Button } from '@/components/ui/Button';
import { addToCart } from '@/features/cart/cartSlice';
import { useListBooksQuery } from '@/features/books/booksApi';
import { BookCard } from '@/features/books/components/BookCard';
import type { Book } from '@/features/books/types';

const SERVICES = [
  {
    title: 'توصيل سريع',
    desc: 'لكافة أنحاء تركيا خلال أيام',
    bg: 'rgba(249,115,22,0.12)',
    stroke: '#ea580c',
    path: 'M1 3h15v13H1z M16 8h4l3 3v5h-7V8z M5.5 18.5a2.5 2.5 0 1 0 0 .01 M18.5 18.5a2.5 2.5 0 1 0 0 .01',
  },
  {
    title: 'دفع آمن',
    desc: 'عند الاستلام أو أونلاين',
    bg: 'rgba(22,163,74,0.12)',
    stroke: '#16a34a',
    path: 'M3 11h18v11H3z M7 11V7a5 5 0 0 1 10 0v4',
  },
  {
    title: 'دعم فني 24/7',
    desc: 'فريقنا جاهز دائماً لمساعدتك',
    bg: 'rgba(30,41,59,0.08)',
    stroke: '#1e293b',
    path: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  },
];

export default function Home() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const { data, isLoading } = useListBooksQuery({ pageSize: 4 });

  function handleAddToCart(book: Book) {
    dispatch(addToCart({ bookId: book.id, qty: 1 }));
    showToast('تمت الإضافة إلى السلة');
  }

  return (
    <div data-screen-label="الرئيسية">
      <div
        className="relative overflow-hidden px-8 pb-15 pt-22 text-center"
        style={{ backgroundImage: 'radial-gradient(circle, var(--surface-dot) 1px, transparent 1px)', backgroundSize: '26px 26px' }}
      >
        <div className="relative">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] px-5 py-2.25 text-[13px] font-bold text-brand-600">
            مكتبة رقمية شاملة <span className="size-1.5 rounded-full bg-brand-500" />
          </div>
          <h1 className="font-display mb-5.5 text-[42px] font-extrabold leading-tight text-[var(--surface-text)] sm:text-[64px]">
            <span className="text-brand-500">كتب</span> تصنع طموحك
          </h1>
          <p className="mx-auto mb-9 max-w-170 text-[19px] leading-loose text-[var(--surface-muted)]">
            مكتبة شاملة توفر كتاباً لكل الأعمار، مع خدمة توصيل لكافة أنحاء تركيا
          </p>
          <Link to="/store">
            <Button size="lg">تصفح الكتب ↓</Button>
          </Link>
          <div className="mt-16 flex flex-wrap justify-center gap-16">
            {[
              ['24/7', 'خدمة العملاء'],
              ['+10', 'تصنيف'],
              ['+5000', 'كتاب متاح'],
            ].map(([n, label]) => (
              <div key={label}>
                <div className="text-[34px] font-black text-[var(--surface-text)]">{n}</div>
                <div className="text-sm font-semibold text-[var(--surface-muted)]">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-8 pb-15 pt-5">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div className="font-display text-[28px] font-bold text-[var(--surface-text)]">كتب مختارة</div>
          <Link to="/store" className="text-[15px] font-bold text-brand-500">
            عرض الكل ←
          </Link>
        </div>
        {isLoading ? (
          <BookGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5.5">
            {data?.books.map((book) => (
              <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}
      </div>

      <div className="border-y border-[var(--surface-border)] bg-[var(--surface-card)] px-8 py-14">
        <div className="mx-auto grid max-w-4xl grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-7 text-center">
          {SERVICES.map((s) => (
            <div key={s.title}>
              <div className="mx-auto mb-3.5 flex size-13 items-center justify-center rounded-2xl" style={{ background: s.bg }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={s.stroke} strokeWidth={2}>
                  <path d={s.path} />
                </svg>
              </div>
              <div className="mb-1.5 font-extrabold text-[var(--surface-text)]">{s.title}</div>
              <div className="text-sm text-[var(--surface-muted)]">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
