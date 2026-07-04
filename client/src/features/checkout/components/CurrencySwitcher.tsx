import clsx from 'clsx';
import { CURRENCIES } from '@/lib/currency';
import type { CurrencyCode } from '@/lib/currency';

export function CurrencySwitcher({ value, onChange }: { value: CurrencyCode; onChange: (c: CurrencyCode) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-[var(--surface-border)] bg-[var(--surface-bg)] p-1" role="radiogroup" aria-label="اختر العملة">
      {CURRENCIES.map((c) => (
        <button
          key={c.code}
          type="button"
          role="radio"
          aria-checked={value === c.code}
          onClick={() => onChange(c.code)}
          className={clsx(
            'cursor-pointer rounded-lg px-4 py-2 text-sm font-bold transition-colors',
            value === c.code ? 'bg-brand-500 text-white' : 'text-[var(--surface-muted)]',
          )}
        >
          {c.symbol} {c.code}
        </button>
      ))}
    </div>
  );
}
