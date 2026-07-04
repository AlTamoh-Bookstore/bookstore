import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { loginSchema } from '@/lib/validationSchemas';
import type { LoginFormValues } from '@/lib/validationSchemas';
import { useLoginMutation } from '../authApi';
import { AuthLayout } from '../components/AuthLayout';
import { SocialLoginButtons } from '../components/SocialLoginButtons';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const [login, { isLoading }] = useLoginMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: yupResolver(loginSchema) });

  async function onSubmit(values: LoginFormValues) {
    try {
      await login(values).unwrap();
      showToast('تم تسجيل الدخول بنجاح');
      const state = location.state as { from?: { pathname: string } } | null;
      navigate(state?.from?.pathname ?? '/', { replace: true });
    } catch (err) {
      showToast((err as { data?: { message?: string } })?.data?.message || 'فشل تسجيل الدخول');
    }
  }

  return (
    <AuthLayout title="تسجيل الدخول" subtitle="أدخل بياناتك للوصول إلى حسابك">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="البريد الإلكتروني" dir="ltr" {...register('email')} error={errors.email?.message} />
        <Input label="كلمة المرور" type="password" {...register('password')} error={errors.password?.message} />
        <div className="-mt-2 text-left">
          <Link to="/forgot-password" className="text-xs font-bold text-brand-500">
            نسيت كلمة المرور؟
          </Link>
        </div>
        <Button type="submit" loading={isLoading} fullWidth>
          تسجيل الدخول
        </Button>
      </form>

      <div className="mt-5">
        <SocialLoginButtons role="user" onSuccess={() => { showToast('تم تسجيل الدخول بنجاح'); navigate('/'); }} />
      </div>

      <p className="mt-6 text-center text-sm text-[var(--surface-muted)]">
        ليس لديك حساب؟{' '}
        <Link to="/signup" className="font-bold text-brand-500">
          إنشاء حساب جديد
        </Link>
      </p>
    </AuthLayout>
  );
}
