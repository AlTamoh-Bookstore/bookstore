import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate, useParams } from 'react-router-dom';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { resetPasswordSchema } from '@/lib/validationSchemas';
import type { ResetPasswordFormValues } from '@/lib/validationSchemas';
import { useResetPasswordMutation } from '../authApi';
import { AuthLayout } from '../components/AuthLayout';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({ resolver: yupResolver(resetPasswordSchema) });

  async function onSubmit(values: ResetPasswordFormValues) {
    if (!token) return;
    try {
      await resetPassword({ token, password: values.password }).unwrap();
      showToast('تم تحديث كلمة المرور بنجاح، يرجى تسجيل الدخول');
      navigate('/login');
    } catch (err) {
      showToast((err as { data?: { message?: string } })?.data?.message || 'الرابط غير صالح أو منتهي الصلاحية');
    }
  }

  return (
    <AuthLayout title="إعادة تعيين كلمة المرور" subtitle="أدخل كلمة مرور جديدة لحسابك">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input label="كلمة المرور الجديدة" type="password" {...register('password')} error={errors.password?.message} />
        <Input label="تأكيد كلمة المرور" type="password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
        <Button type="submit" loading={isLoading} fullWidth>
          تحديث كلمة المرور
        </Button>
      </form>
    </AuthLayout>
  );
}
