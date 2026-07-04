const FEATURES = [
  { title: 'شغف بالمعرفة', desc: 'نختار كتبنا بعناية فائقة', bg: 'rgba(30,41,59,0.9)' },
  { title: 'جودة عالية', desc: 'كتب أصلية ومطبوعة بأفضل المعايير', bg: '#f97316' },
  { title: 'دعم مباشر', desc: 'فريق متخصص لخدمتك على مدار الساعة', bg: 'rgba(30,41,59,0.9)' },
];

export default function About() {
  return (
    <div className="relative overflow-hidden" data-screen-label="من نحن">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, var(--surface-dot) 1px, transparent 1px)', backgroundSize: '26px 26px' }}
      />
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-9 px-8 pb-18 pt-16 sm:grid-cols-[1fr_1.2fr] sm:items-center">
        <div className="flex flex-col gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-5.5 py-5">
              <div>
                <div className="mb-1.5 text-base font-extrabold text-[var(--surface-text)]">{f.title}</div>
                <div className="text-[13px] text-[var(--surface-muted)]">{f.desc}</div>
              </div>
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl" style={{ background: f.bg }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
            </div>
          ))}
        </div>

        <div className="text-right">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] px-5 py-2.25 text-[13px] font-bold text-brand-600">
            قصتنا <span className="size-1.5 rounded-full bg-brand-500" />
          </div>
          <h1 className="font-display mb-4.5 text-[36px] font-bold leading-tight text-[var(--surface-text)] sm:text-[48px]">
            من <span className="text-brand-500">نحن</span>
          </h1>
          <p className="mb-6 max-w-140 text-base leading-loose text-[var(--surface-text)]">
            <strong>مكتبة الطموح</strong> تهدف إلى جعل المعرفة متاحة لكل الأعمار من خلال كتب مختارة بعناية وتوصيل موثوق
            وخدمة عملاء مميزة.
          </p>
          <div className="mb-6 flex flex-wrap gap-3.5">
            {['أكثر من 5000 كتاب متاح', 'خدمة 24/7', 'توصيل إلى كافة تركيا'].map((t) => (
              <div key={t} className="flex items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-4 py-2.5 text-[13px] font-bold text-[var(--surface-text)]">
                {t}
              </div>
            ))}
          </div>
          <div className="inline-flex items-center gap-4 rounded-2xl border border-brand-500/25 bg-brand-500/10 px-5.5 py-4">
            <div>
              <div className="text-base font-extrabold text-[var(--surface-text)]">ثقة أكثر من 40K قارئ</div>
              <div className="mt-0.5 text-[13px] text-[var(--surface-muted)]">تقييم ممتاز على جميع المنصات</div>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-500">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
                <circle cx="12" cy="8" r="6" />
                <path d="M15.5 13.5L17 22l-5-3-5 3 1.5-8.5" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="relative pb-14 text-center text-sm font-semibold text-[var(--surface-muted)]">
        نحن هنا لنساعدك في رحلتك نحو المعرفة
      </div>
    </div>
  );
}
