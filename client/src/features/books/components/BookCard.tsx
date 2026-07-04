import { Link } from 'react-router-dom';
import { accentFor } from '../categoryAccent';
import type { Book } from '../types';
import { formatMoney } from '@/lib/currency';

export function BookCard({ book, onAddToCart }: { book: Book; onAddToCart: (book: Book) => void }) {
  const accent = accentFor(book.category);

  return (
    <Link
      to={`/store/${book.id}`}
      className="flex h-full cursor-pointer flex-col gap-2.5 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 transition-transform hover:-translate-y-0.5"
    >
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
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={accent.stripe} strokeWidth={1.8}>
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            <div className="mt-2 font-mono text-[9px] tracking-wide" style={{ color: accent.stripe }}>
              غلاف الكتاب
            </div>
          </>
        )}
      </div>

      <span
        className="self-start rounded-full px-2.75 py-0.75 text-[11px] font-bold"
        style={{ background: accent.badgeBg, color: accent.badgeText }}
      >
        {book.category}
      </span>
      <div className="text-[15px] font-extrabold leading-snug text-[var(--surface-text)]">{book.title}</div>
      <div className="text-[13px] text-[var(--surface-muted)]">{book.author}</div>

      <div className="mt-auto flex items-center justify-between pt-1.5">
        <div className="text-[17px] font-black text-brand-500">{formatMoney(book.price, 'TRY')}</div>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAddToCart(book);
          }}
          aria-label={`أضف ${book.title} إلى السلة`}
          className="flex size-8.5 cursor-pointer items-center justify-center rounded-[10px] bg-green-600 text-white"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5}>
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>
    </Link>
  );
}
