export function GatewayNotConfigured({ gateway }: { gateway: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--surface-border)] bg-[var(--surface-bg)] p-5 text-sm text-[var(--surface-muted)]">
      <p className="mb-1 font-bold text-[var(--surface-text)]">بوابة الدفع {gateway} غير مُفعّلة بعد</p>
      <p>
        هذا الجزء من الكود متصل فعلياً بواجهة {gateway}، لكنه يحتاج مفاتيح API خاصة بك لتصبح المدفوعات فعلية. جرّب
        بوابة أخرى أو أضف المفاتيح في <code className="font-mono text-xs">server/.env</code>.
      </p>
    </div>
  );
}
