import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { toggleDarkMode } from '@/theme/themeSlice';

const NAV_LINKS = [
  { to: '/', label: 'الرئيسية', icon: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' },
  { to: '/store', label: 'الكتب', icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' },
  { to: '/services', label: 'خدماتنا', icon: 'M1 3h15v13H1z' },
  { to: '/about', label: 'من نحن', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' },
  { to: '/contact', label: 'تواصل معنا', icon: 'M4 4h16v16H4z' },
];

export function Header() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const user = useAppSelector((s) => s.auth.user);
  const cartCount = useAppSelector((s) => s.cart.items.reduce((n, i) => n + i.qty, 0));
  const [search, setSearch] = useState('');

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    navigate(`/store?q=${encodeURIComponent(search)}`);
  }

  return (
    <div className="sticky top-0 z-40">
      <div className="bg-linear-to-br from-navy-700 to-navy-900 px-5 py-2.5 text-center text-[13px] font-bold text-white">
        تسوق من قائمة الكتب المتوفرة الآن بأسعار مميزة وتوصيل مجاني فوق 200 ₺
      </div>

      <div className="flex flex-wrap items-center justify-between gap-5 border-b border-[var(--surface-border)] bg-[var(--surface-nav)] px-8 py-4 backdrop-blur-md">
        <Link to="/" className="flex items-center gap-3">
          <img src="/logo.png" alt="مكتبة الطموح" className="size-11.5 shrink-0 rounded-xl object-contain" />
          <div>
            <div className="font-display text-[19px] font-bold leading-tight text-[var(--surface-text)]">
              مكتبة <span className="text-brand-500">الطموح</span>
            </div>
            <div className="text-[11px] font-medium text-[var(--surface-muted)]">كتب • معرفة • طموح</div>
          </div>
        </Link>

        <form onSubmit={onSearchSubmit} className="relative min-w-55 max-w-130 flex-1">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--surface-muted)" strokeWidth={2} className="absolute right-4 top-1/2 -translate-y-1/2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <label htmlFor="header-search" className="sr-only">
            ابحث عن كتاب أو مؤلف
          </label>
          <input
            id="header-search"
            type="text"
            placeholder="ابحث عن كتاب أو مؤلف..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] py-2.75 pe-4 ps-11 text-sm text-[var(--surface-text)] placeholder:text-[var(--surface-muted)]"
          />
        </form>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => dispatch(toggleDarkMode())}
            title="الوضع الليلي"
            aria-label="تبديل الوضع الليلي"
            className="flex size-9.5 items-center justify-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--surface-text)] cursor-pointer"
          >
            {darkMode ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <Link
            to={user ? (user.role === 'host' ? '/host' : '/account') : '/login'}
            title={user ? user.name : 'تسجيل الدخول'}
            aria-label={user ? 'حسابي' : 'تسجيل الدخول'}
            className="flex size-9.5 items-center justify-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--surface-text)]"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </Link>

          <Link
            to="/cart"
            title="السلة"
            aria-label={`السلة، ${cartCount} عناصر`}
            className="relative flex size-9.5 items-center justify-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--surface-text)]"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -left-1 -top-1 flex size-4.25 items-center justify-center rounded-full bg-green-600 text-[10px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      <nav className="flex flex-wrap items-center justify-center gap-1.5 border-b border-[var(--surface-border)] bg-[var(--surface-card)] px-8 py-1.5 text-[15px] font-semibold">
        {NAV_LINKS.map((link) => {
          const active = link.to === '/' ? location.pathname === '/' : location.pathname.startsWith(link.to);
          return (
            <Link
              key={link.to}
              to={link.to}
              className={clsx(
                'flex items-center gap-1.5 rounded-[10px] px-3.5 py-2.25 transition-colors',
                active ? 'bg-brand-500/12 text-brand-600' : 'text-[var(--surface-text)] hover:bg-brand-50 dark:hover:bg-white/5',
              )}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d={link.icon} />
              </svg>
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
