import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableRowSkeleton } from '@/components/ui/Skeletons';
import { formatMoney } from '@/lib/currency';
import { accentFor, CATEGORIES } from '@/features/books/categoryAccent';
import type { Book } from '@/features/books/types';
import { useListHostBooksQuery, useListHostOrdersQuery, useUpdateOrderStatusMutation } from '../hostApi';
import { BookForm } from '../components/BookForm';
import { BookDataTable } from '../components/BookDataTable';

type Tab = 'add' | 'manage' | 'orders' | 'stats';

const TABS: { key: Tab; label: string }[] = [
  { key: 'add', label: 'إضافة كتاب' },
  { key: 'manage', label: 'إدارة الكتب' },
  { key: 'orders', label: 'الطلبات' },
  { key: 'stats', label: 'الإحصائيات' },
];

export default function HostDashboard() {
  const [tab, setTab] = useState<Tab>('add');
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  return (
    <div className="mx-auto max-w-6xl px-8 pb-18 pt-9">
      <h1 className="font-display mb-1.5 text-[28px] font-bold text-[var(--surface-text)]">لوحة تحكم المكتبة</h1>
      <p className="mb-7 text-sm text-[var(--surface-muted)]">إدارة الكتب والطلبات والإحصائيات</p>

      <div className="mb-7 flex flex-wrap gap-2 border-b border-[var(--surface-border)]">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => {
              setTab(t.key);
              if (t.key !== 'add') setEditingBook(null);
            }}
            className={clsx(
              'cursor-pointer border-b-2 px-5 py-2.75 text-sm font-bold transition-colors',
              tab === t.key ? 'border-brand-500 text-brand-500' : 'border-transparent text-[var(--surface-muted)]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'add' && (
        <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-6.5">
          <div className="mb-4 text-[17px] font-extrabold text-[var(--surface-text)]">
            {editingBook ? `تعديل: ${editingBook.title}` : 'إضافة كتاب جديد'}
          </div>
          <BookForm
            key={editingBook?.id ?? 'new'}
            initialBook={editingBook ?? undefined}
            onSaved={() => {
              setEditingBook(null);
              setTab('manage');
            }}
          />
        </div>
      )}

      {tab === 'manage' && (
        <BookDataTable
          onEdit={(book) => {
            setEditingBook(book);
            setTab('add');
          }}
        />
      )}

      {tab === 'orders' && <OrdersTab />}
      {tab === 'stats' && <StatsTab />}
    </div>
  );
}

function OrdersTab() {
  const { data, isLoading } = useListHostOrdersQuery();
  const [updateStatus] = useUpdateOrderStatusMutation();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[var(--surface-border)]">
        <TableRowSkeleton columns={5} />
        <TableRowSkeleton columns={5} />
      </div>
    );
  }

  if (!data || data.orders.length === 0) {
    return <EmptyState icon="🧾" title="لا توجد طلبات بعد" />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--surface-border)]">
      <table className="w-full min-w-140 border-collapse text-sm">
        <thead className="bg-[var(--surface-bg)] text-xs font-extrabold text-[var(--surface-muted)]">
          <tr>
            {['رقم الطلب', 'العميل', 'عدد الكتب', 'الإجمالي', 'الحالة'].map((h) => (
              <th key={h} className="px-4.5 py-3.5 text-right">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.orders.map((o) => (
            <tr key={o.id} className="border-t border-[var(--surface-border)] text-[var(--surface-text)]">
              <td className="px-4.5 py-3.5 font-mono text-xs">{o.id}</td>
              <td className="px-4.5 py-3.5">{o.name}</td>
              <td className="px-4.5 py-3.5 text-[var(--surface-muted)]">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
              <td className="px-4.5 py-3.5 font-bold text-brand-500">{formatMoney(o.total, o.currency)}</td>
              <td className="px-4.5 py-3.5">
                <button
                  onClick={() => updateStatus({ id: o.id, status: o.status === 'مكتملة' ? 'قيد المعالجة' : 'مكتملة' })}
                  className={clsx(
                    'cursor-pointer rounded-full px-3.5 py-1.25 text-xs font-bold',
                    o.status === 'مكتملة' ? 'bg-green-600/14 text-green-700' : 'bg-brand-500/14 text-brand-600',
                  )}
                >
                  {o.status}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatsTab() {
  const { data: booksData, isLoading: booksLoading } = useListHostBooksQuery({ pageSize: 500 });
  const { data: ordersData, isLoading: ordersLoading } = useListHostOrdersQuery();

  const hostBookIds = useMemo(() => new Set((booksData?.books ?? []).map((b) => b.id)), [booksData]);

  const revenue = useMemo(() => {
    if (!ordersData) return 0;
    return ordersData.orders.reduce(
      (sum, o) => sum + o.items.filter((i) => hostBookIds.has(i.bookId)).reduce((s, i) => s + i.price * i.qty, 0),
      0,
    );
  }, [ordersData, hostBookIds]);

  const categoryRevenue = useMemo(() => {
    const totals: Record<string, number> = { 'روايات': 0, 'أدب': 0, 'تاريخ': 0 };
    ordersData?.orders.forEach((o) => {
      o.items.forEach((i) => {
        if (hostBookIds.has(i.bookId) && totals[i.category] !== undefined) totals[i.category] += i.price * i.qty;
      });
    });
    return totals;
  }, [ordersData, hostBookIds]);

  if (booksLoading || ordersLoading) {
    return (
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4.5">
        <div className="skeleton h-28 rounded-2xl" />
        <div className="skeleton h-28 rounded-2xl" />
        <div className="skeleton h-28 rounded-2xl" />
      </div>
    );
  }

  const maxCatRevenue = Math.max(1, ...Object.values(categoryRevenue));

  return (
    <div>
      <div className="mb-8 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4.5">
        <StatCard label="إجمالي الإيرادات" value={formatMoney(revenue, 'TRY')} />
        <StatCard label="عدد الطلبات" value={String(ordersData?.orders.length ?? 0)} />
        <StatCard label="عدد الكتب في المخزون" value={String(booksData?.total ?? 0)} />
      </div>

      <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-6.5">
        <div className="mb-5 font-extrabold text-[var(--surface-text)]">المبيعات حسب التصنيف</div>
        <div className="flex flex-col gap-4">
          {CATEGORIES.map((cat) => {
            const accent = accentFor(cat);
            const pct = Math.round((categoryRevenue[cat] / maxCatRevenue) * 100);
            return (
              <div key={cat}>
                <div className="mb-1.5 flex justify-between text-[13px] font-bold text-[var(--surface-text)]">
                  <span>{cat}</span>
                  <span>{formatMoney(categoryRevenue[cat], 'TRY')}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--surface-bg)]">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: accent.stripe }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5.5">
      <div className="mb-2 text-[13px] font-semibold text-[var(--surface-muted)]">{label}</div>
      <div className="text-[26px] font-black text-[var(--surface-text)]">{value}</div>
    </div>
  );
}
