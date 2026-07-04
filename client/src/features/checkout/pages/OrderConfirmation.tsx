import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export default function OrderConfirmation() {
  const { id } = useParams();

  return (
    <div className="mx-auto max-w-lg px-8 py-22 text-center">
      <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-green-600/12">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={2.5}>
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </div>
      <h1 className="font-display mb-2.5 text-[26px] font-bold text-[var(--surface-text)]">تم استلام طلبك بنجاح!</h1>
      <div className="mb-1.5 text-[15px] text-[var(--surface-muted)]">رقم الطلب</div>
      <div className="font-mono mb-7 text-xl font-bold text-brand-500">{id}</div>
      <p className="mb-8 text-sm leading-loose text-[var(--surface-muted)]">
        سيتواصل معك فريقنا قريباً لتأكيد التوصيل. شكراً لثقتك بمكتبة الطموح.
      </p>
      <Link to="/">
        <Button size="lg">العودة للرئيسية</Button>
      </Link>
    </div>
  );
}
