import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { forgotPasswordSchema } from '@/lib/validationSchemas';
import type { ForgotPasswordFormValues } from '@/lib/validationSchemas';
import { useForgotPasswordMutation } from '../authApi';
import { AuthLayout } from '../components/AuthLayout';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({ resolver: yupResolver(forgotPasswordSchema) });

  async function onSubmit(values: ForgotPasswordFormValues) {
    await forgotPassword(values).unwrap();
    setSent(true);
  }

  return (
    <AuthLayout title="نسيت كلمة المرور؟" subtitle="أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين">
      {sent ? (
        <div className="rounded-xl bg-green-600/10 p-4 text-sm font-semibold text-green-700 dark:text-green-400">
          إذا كان بريدك الإلكتروني مسجلاً لدينا، فستصلك رسالة تحتوي على رابط إعادة التعيين خلال دقائق.
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input label="البريد الإلكتروني" dir="ltr" {...register('email')} error={errors.email?.message} />
          <Button type="submit" loading={isLoading} fullWidth>
            إرسال رابط إعادة التعيين
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-[var(--surface-muted)]">
        <Link to="/login" className="font-bold text-brand-500">
          العودة لتسجيل الدخول
        </Link>
      </p>
    </AuthLayout>
  );
}
