import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Input, TextArea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { contactSchema } from '@/lib/validationSchemas';
import type { ContactFormValues } from '@/lib/validationSchemas';

const CONTACT_CARDS = [
  { title: 'الهاتف', value: '+90 500 000 00 00', dir: 'ltr', bg: '#1e293b' },
  { title: 'الواتساب', value: 'تواصل مباشر', dir: 'rtl', bg: '#16a34a' },
  { title: 'الموقع', value: 'تركيا - جميع المدن', dir: 'rtl', bg: '#f97316' },
  { title: 'ساعات العمل', value: 'نحن نعمل 24 / 7', dir: 'rtl', bg: '#1e293b' },
];

export default function Contact() {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({ resolver: yupResolver(contactSchema) });

  async function onSubmit() {
    await new Promise((r) => setTimeout(r, 400));
    reset();
    showToast('تم إرسال رسالتك بنجاح');
  }

  return (
    <div className="relative overflow-hidden" data-screen-label="تواصل معنا">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, var(--surface-dot) 1px, transparent 1px)', backgroundSize: '26px 26px' }}
      />
      <div className="relative mx-auto max-w-5xl px-8 pb-18 pt-16">
        <div className="mb-11 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] px-5 py-2.25 text-[13px] font-bold text-brand-600">
            تواصل معنا <span className="size-1.5 rounded-full bg-brand-500" />
          </div>
          <h1 className="font-display text-[42px] font-bold text-[var(--surface-text)]">
            نحن في <span className="text-brand-500">خدمتك</span>
          </h1>
          <p className="mt-2.5 text-base text-[var(--surface-muted)]">
            فريقنا جاهز للإجابة على استفساراتك ومساعدتك في اختيار الكتب المناسبة
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-[1.3fr_1fr]">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4.5 rounded-[20px] border border-[var(--surface-border)] bg-[var(--surface-card)] p-8"
          >
            <div className="text-[19px] font-extrabold text-[var(--surface-text)]">أرسل لنا رسالة</div>
            <Input label="الاسم الكامل" placeholder="أدخل اسمك الكامل" {...register('name')} error={errors.name?.message} />
            <Input
              label="البريد الإلكتروني"
              dir="ltr"
              placeholder="أدخل بريدك الإلكتروني"
              {...register('email')}
              error={errors.email?.message}
            />
            <TextArea label="الرسالة" rows={5} placeholder="اكتب رسالتك هنا..." {...register('message')} error={errors.message?.message} />
            <Button type="submit" loading={isSubmitting} className="bg-linear-to-br from-brand-400 to-brand-600">
              إرسال الرسالة
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </Button>
          </form>

          <div className="flex flex-col gap-3.5">
            {CONTACT_CARDS.map((c) => (
              <div key={c.title} className="flex items-center justify-between gap-3.5 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-5 py-4.5">
                <div>
                  <div className="mb-1 text-[15px] font-extrabold text-[var(--surface-text)]">{c.title}</div>
                  <div className="text-[13px] text-[var(--surface-muted)]" dir={c.dir}>
                    {c.value}
                  </div>
                </div>
                <div className="flex size-10.5 shrink-0 items-center justify-center rounded-[11px]" style={{ background: c.bg }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
                    <circle cx="12" cy="12" r="9" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
