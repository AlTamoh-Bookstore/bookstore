import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { useToast } from '@/components/ui/ToastProvider';
import { BookGridSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { addToCart } from '@/features/cart/cartSlice';
import { useListBooksQuery } from '../booksApi';
import { CATEGORIES } from '../categoryAccent';
import { BookCard } from '../components/BookCard';
import type { Book } from '../types';

const ALL = 'الكل';

export default function Store() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState(ALL);
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  const { data, isLoading, isFetching } = useListBooksQuery({ search, category, pageSize: 60 });

  const chips = useMemo(() => [ALL, ...CATEGORIES], []);

  function handleSearchChange(value: string) {
    setSearch(value);
    setParams(value ? { q: value } : {});
  }

  function handleAddToCart(book: Book) {
    dispatch(addToCart({ bookId: book.id, qty: 1 }));
    showToast('تمت الإضافة إلى السلة');
  }

  return (
    <div className="mx-auto max-w-6xl px-8 pb-18 pt-10" data-screen-label="المتجر">
      <h1 className="font-display mb-2 text-[30px] font-bold text-[var(--surface-text)]">تصفح الكتب</h1>
      <p className="mb-7 text-[15px] text-[var(--surface-muted)]">{data?.total ?? 0} كتاب</p>

      <div className="mb-6 flex flex-wrap gap-3.5">
        <div className="relative min-w-60 flex-1">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--surface-muted)" strokeWidth={2} className="absolute right-4 top-1/2 -translate-y-1/2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <label htmlFor="store-search" className="sr-only">
            ابحث عن كتاب أو مؤلف
          </label>
          <input
            id="store-search"
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="ابحث عن كتاب أو مؤلف..."
            className="w-full rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] py-3.25 pe-4 ps-11 text-sm text-[var(--surface-text)]"
          />
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-2.5" role="group" aria-label="تصفية حسب التصنيف">
        {chips.map((chip) => {
          const active = category === chip;
          return (
            <button
              key={chip}
              onClick={() => setCategory(chip)}
              aria-pressed={active}
              className={
                active
                  ? 'cursor-pointer rounded-full border border-brand-500 bg-brand-500 px-5 py-2.25 text-sm font-bold text-white'
                  : 'cursor-pointer rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] px-5 py-2.25 text-sm font-bold text-[var(--surface-text)]'
              }
            >
              {chip}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <BookGridSkeleton />
      ) : data && data.books.length > 0 ? (
        <div className={`grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5 ${isFetching ? 'opacity-60' : ''}`}>
          {data.books.map((book) => (
            <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
          ))}
        </div>
      ) : (
        <EmptyState icon="📭" title="لا توجد كتب مطابقة لبحثك" />
      )}
    </div>
  );
}
