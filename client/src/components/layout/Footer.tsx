import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '@/components/ui/ToastProvider';

export function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  function subscribe() {
    if (!email.trim()) {
      showToast('يرجى إدخال بريدك الإلكتروني');
      return;
    }
    setEmail('');
    showToast('تم اشتراكك في النشرة البريدية');
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="mt-5 border-t border-[var(--surface-border)] bg-[var(--surface-card)]">
      <div className="mx-auto max-w-6xl px-8 pt-9">
        <div className="flex flex-wrap items-center justify-between gap-8 rounded-2xl border border-[var(--surface-border)] border-b-3 border-b-brand-500 p-7">
          <div className="min-w-75 flex-1">
            <div className="mb-3.5 text-right text-[17px] font-extrabold text-[var(--surface-text)]">
              لا تفوت عروضنا! اشترك في الأخبار البريدية الخاصة بنا
            </div>
            <div className="flex flex-wrap gap-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                البريد الإلكتروني للنشرة البريدية
              </label>
              <input
                id="newsletter-email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="أدخل بريدك الإلكتروني هنا"
                className="min-w-50 flex-1 rounded-full border border-[var(--surface-border)] bg-[var(--surface-bg)] px-4.5 py-3.5 text-sm text-[var(--surface-text)]"
              />
              <button
                onClick={subscribe}
                className="cursor-pointer rounded-full bg-navy-700 px-8.5 py-3.5 text-sm font-bold text-white"
              >
                إرسال
              </button>
            </div>
          </div>
          <div className="text-center">
            <div className="mb-3.5 text-sm font-semibold text-[var(--surface-muted)]">ابق على تواصل معنا</div>
            <div className="flex justify-center gap-3">
              {[
                { bg: '#25D366', label: 'واتساب' },
                { bg: 'linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)', label: 'انستغرام' },
                { bg: '#1877F2', label: 'فيسبوك' },
              ].map((s) => (
                <button
                  key={s.label}
                  onClick={() => showToast('هذه الصفحة قيد الإنشاء')}
                  aria-label={s.label}
                  style={{ background: s.bg }}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-full text-white"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
                    <circle cx="12" cy="12" r="9" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-8 px-8 pb-8 pt-11">
        <div className="text-right">
          <img src="/logo.png" alt="مكتبة الطموح" className="mb-3.5 size-16 rounded-2xl object-contain" />
          <p className="mr-auto max-w-70 text-[13px] leading-loose text-[var(--surface-muted)]">
            تسعى مكتبة الطموح لتكون مصدر معرفة يصل إلى عقول ونفوس القراء في مختلف الأعمار، من خلال كتب مختارة بعناية
            وتوصيل موثوق لكافة أنحاء تركيا.
          </p>
        </div>

        <div>
          <div className="mb-4.5 text-[15px] font-extrabold text-[var(--surface-text)]">متجرنا الرئيسي</div>
          <div className="flex flex-col items-start gap-3 text-sm text-[var(--surface-muted)]">
            <span>إسطنبول، الفاتح، تركيا</span>
            <span dir="ltr">+90 500 000 00 00</span>
            <span dir="ltr">info@maktabat-tumouh.com</span>
          </div>
        </div>

        <div>
          <div className="mb-4.5 text-[15px] font-extrabold text-[var(--surface-text)]">التنقل</div>
          <div className="flex flex-col items-start gap-3">
            {[
              { to: '/', label: 'الرئيسية' },
              { to: '/store', label: 'الكتب' },
              { to: '/services', label: 'خدماتنا' },
              { to: '/about', label: 'من نحن' },
              { to: '/contact', label: 'تواصل معنا' },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="text-sm text-[var(--surface-muted)] hover:text-brand-500">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="relative flex items-center justify-center border-t border-[var(--surface-border)] px-8 py-4.5">
        <div className="text-center text-[13px] text-[var(--surface-muted)]">جميع الحقوق محفوظة لمكتبة الطموح © 2026</div>
        <button
          onClick={scrollTop}
          title="العودة للأعلى"
          aria-label="العودة للأعلى"
          className="absolute left-8 flex size-10 cursor-pointer items-center justify-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--surface-text)]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      </div>
    </footer>
  );
}
