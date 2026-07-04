import type { ReactNode } from 'react';

export function EmptyState({
  icon = '📭',
  title,
  description,
  action,
}: {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
      <div className="mb-3 text-4xl" aria-hidden="true">
        {icon}
      </div>
      <div className="text-base font-bold text-[var(--surface-text)]">{title}</div>
      {description && <div className="mt-1.5 text-sm text-[var(--surface-muted)]">{description}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
