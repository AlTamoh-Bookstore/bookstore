import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableRowSkeleton } from '@/components/ui/Skeletons';
import { formatMoney } from '@/lib/currency';
import { useMyOrdersQuery } from '@/features/checkout/ordersApi';
import { useLogoutMutation } from '../authApi';

export default function Account() {
  const user = useAppSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();
  const { data, isLoading } = useMyOrdersQuery();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <div className="mx-auto max-w-4xl px-8 pb-18 pt-10">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] font-bold text-[var(--surface-text)]">حسابي</h1>
          <p className="text-sm text-[var(--surface-muted)]">{user?.name} · {user?.email}</p>
        </div>
        <Button variant="ghost" onClick={handleLogout}>
          تسجيل الخروج
        </Button>
      </div>

      <div className="mb-4 text-lg font-extrabold text-[var(--surface-text)]">طلباتي</div>

      {isLoading ? (
        <div className="rounded-2xl border border-[var(--surface-border)]">
          <TableRowSkeleton columns={4} />
          <TableRowSkeleton columns={4} />
        </div>
      ) : data && data.orders.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-[var(--surface-border)]">
          <div className="grid grid-cols-4 gap-2.5 bg-[var(--surface-bg)] px-4.5 py-3.5 text-xs font-extrabold text-[var(--surface-muted)]">
            <div>رقم الطلب</div>
            <div>عدد الكتب</div>
            <div>الإجمالي</div>
            <div>الحالة</div>
          </div>
          {data.orders.map((o) => (
            <div key={o.id} className="grid grid-cols-4 gap-2.5 border-t border-[var(--surface-border)] px-4.5 py-3.5 text-sm text-[var(--surface-text)]">
              <div className="font-mono text-xs">{o.id}</div>
              <div>{o.items.reduce((n, i) => n + i.qty, 0)}</div>
              <div className="font-bold text-brand-500">{formatMoney(o.total, o.currency)}</div>
              <div>{o.status}</div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="🧾" title="لا توجد طلبات بعد" />
      )}
    </div>
  );
}
