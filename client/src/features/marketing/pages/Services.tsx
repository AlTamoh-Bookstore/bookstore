const SERVICE_CARDS = [
  { title: 'دعم عملاء مباشر', desc: 'تواصل معنا عبر الواتساب في أي وقت خلال اليوم للمساعدة', bg: '#1e293b', path: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' },
  { title: 'ضمان الجودة', desc: 'كل الكتب مختارة بعناية وتقييم جودة عالٍ من مصادر موثوقة', bg: '#f97316', path: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
  { title: 'تغطية شاملة', desc: 'نصل إليك في جميع المدن والمناطق التركية بلا استثناء', bg: '#1e293b', path: 'M12 21s7-6.5 7-11a7 7 0 0 0-14 0c0 4.5 7 11 7 11z' },
  { title: 'دفع آمن', desc: 'دفع آمن عبر التحويل البنكي IBAN أو عند الاستلام', bg: '#f97316', path: 'M2 5h20v14H2z M2 10h20' },
  { title: 'توصيل سريع', desc: 'خدمة توصيل سريعة وموثوقة خلال 2-3 أيام إلى جميع المدن التركية', bg: '#1e293b', path: 'M1 7h14v10H1z M15 10h4l4 4v3h-8z' },
];

export default function Services() {
  return (
    <div className="relative overflow-hidden" data-screen-label="خدماتنا">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, var(--surface-dot) 1px, transparent 1px)', backgroundSize: '26px 26px' }}
      />
      <div className="relative mx-auto max-w-6xl px-8 pb-18 pt-16">
        <div className="mb-11 text-center">
          <div className="mb-5.5 inline-flex items-center gap-2 rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] px-5 py-2.25 text-[13px] font-bold text-brand-600">
            خدمات متميزة <span className="size-1.5 rounded-full bg-brand-500" />
          </div>
          <h1 className="font-display text-[42px] font-bold leading-tight text-[var(--surface-text)]">
            خدماتنا <span className="text-brand-500">المتكاملة</span>
          </h1>
          <p className="mt-3 text-base text-[var(--surface-muted)]">
            نقدم لك تجربة شراء مميزة مع خدمات شاملة وموثوقة في كل خطوة
          </p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-5">
          {SERVICE_CARDS.map((s) => (
            <div key={s.title} className="rounded-[18px] border border-[var(--surface-border)] bg-[var(--surface-card)] px-5 py-7.5 text-center">
              <div className="mx-auto mb-4.5 flex size-16 items-center justify-center rounded-full" style={{ background: s.bg }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
                  <path d={s.path} />
                </svg>
              </div>
              <div className="mb-2 text-base font-extrabold text-[var(--surface-text)]">{s.title}</div>
              <div className="text-[13px] leading-loose text-[var(--surface-muted)]">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
