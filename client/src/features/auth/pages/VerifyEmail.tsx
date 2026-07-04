import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useVerifyEmailMutation } from '../authApi';
import { AuthLayout } from '../components/AuthLayout';

export default function VerifyEmail() {
  const { token } = useParams();
  const [verifyEmail] = useVerifyEmailMutation();
  const [state, setState] = useState<'pending' | 'success' | 'error'>('pending');
  const ranOnce = useRef(false);

  useEffect(() => {
    if (!token || ranOnce.current) return;
    ranOnce.current = true;
    verifyEmail({ token })
      .unwrap()
      .then(() => setState('success'))
      .catch(() => setState('error'));
  }, [token, verifyEmail]);

  return (
    <AuthLayout title="تفعيل البريد الإلكتروني">
      {state === 'pending' && <p className="text-sm text-[var(--surface-muted)]">جاري التحقق من رابط التفعيل...</p>}
      {state === 'success' && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-green-600/10 p-4 text-sm font-semibold text-green-700 dark:text-green-400">
            تم تفعيل بريدك الإلكتروني بنجاح!
          </div>
          <Link to="/login">
            <Button fullWidth>تسجيل الدخول</Button>
          </Link>
        </div>
      )}
      {state === 'error' && (
        <div className="rounded-xl bg-red-600/10 p-4 text-sm font-semibold text-red-600">
          رابط التفعيل غير صالح أو منتهي الصلاحية.
        </div>
      )}
    </AuthLayout>
  );
}
