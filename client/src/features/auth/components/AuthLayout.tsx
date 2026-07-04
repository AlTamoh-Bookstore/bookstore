import type { ReactNode } from 'react';

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-8 py-14">
      <div className="rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-8 shadow-xl shadow-black/5">
        <h1 className="font-display mb-1.5 text-2xl font-bold text-[var(--surface-text)]">{title}</h1>
        {subtitle && <p className="mb-6 text-sm text-[var(--surface-muted)]">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
