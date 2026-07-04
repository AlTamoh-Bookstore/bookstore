import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { signupSchema } from '@/lib/validationSchemas';
import type { SignupFormValues } from '@/lib/validationSchemas';
import type { Role } from '../types';
import { useRegisterMutation } from '../authApi';
import { AuthLayout } from '../components/AuthLayout';
import { SocialLoginButtons } from '../components/SocialLoginButtons';

export default function Signup() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [role, setRole] = useState<Role>('user');
  const [registerUser, { isLoading }] = useRegisterMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({ resolver: yupResolver(signupSchema) });

  async function onSubmit(values: SignupFormValues) {
    try {
      await registerUser({ name: values.name, email: values.email, password: values.password, role }).unwrap();
      showToast('تم إنشاء حسابك بنجاح، تحقق من بريدك لتفعيل الحساب');
      navigate('/');
    } catch (err) {
      showToast((err as { data?: { message?: string } })?.data?.message || 'فشل إنشاء الحساب');
    }
  }

  return (
    <AuthLayout title="إنشاء حساب جديد" subtitle="انضم إلى مكتبة الطموح كقارئ أو كناشر">
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-bg)] p-1">
        {(['user', 'host'] as Role[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={clsx(
              'cursor-pointer rounded-lg py-2 text-sm font-bold transition-colors',
              role === r ? 'bg-brand-500 text-white' : 'text-[var(--surface-muted)]',
            )}
          >
            {r === 'user' ? 'قارئ' : 'ناشر (Host)'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="الاسم الكامل" {...register('name')} error={errors.name?.message} />
        <Input label="البريد الإلكتروني" dir="ltr" {...register('email')} error={errors.email?.message} />
        <Input label="كلمة المرور" type="password" {...register('password')} error={errors.password?.message} />
        <Input label="تأكيد كلمة المرور" type="password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
        <Button type="submit" loading={isLoading} fullWidth>
          إنشاء الحساب
        </Button>
      </form>

      <div className="mt-5">
        <SocialLoginButtons role={role} onSuccess={() => { showToast('تم إنشاء الحساب بنجاح'); navigate('/'); }} />
      </div>

      <p className="mt-6 text-center text-sm text-[var(--surface-muted)]">
        لديك حساب بالفعل؟{' '}
        <Link to="/login" className="font-bold text-brand-500">
          تسجيل الدخول
        </Link>
      </p>
    </AuthLayout>
  );
}
