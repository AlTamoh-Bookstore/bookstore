import { useEffect, useRef, useState } from 'react';
import { useCreateIyzicoCheckoutMutation } from '../paymentsApi';
import { GatewayNotConfigured } from './GatewayNotConfigured';

// iyzico's checkout-form API returns an HTML snippet containing a <script>
// that renders their hosted card form inline. Injecting via
// dangerouslySetInnerHTML alone won't execute the <script> tag, so we
// re-create it manually once mounted.
function injectExecutableHtml(container: HTMLDivElement, html: string) {
  container.innerHTML = html;
  const scripts = Array.from(container.querySelectorAll('script'));
  for (const oldScript of scripts) {
    const newScript = document.createElement('script');
    for (const attr of oldScript.attributes) newScript.setAttribute(attr.name, attr.value);
    newScript.textContent = oldScript.textContent;
    oldScript.replaceWith(newScript);
  }
}

export function IyzicoCheckout({ orderId }: { orderId: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [createCheckout] = useCreateIyzicoCheckoutMutation();
  const [notConfigured, setNotConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    createCheckout({ orderId })
      .unwrap()
      .then((res) => {
        if ('checkoutFormContent' in res && containerRef.current) {
          injectExecutableHtml(containerRef.current, res.checkoutFormContent);
        } else {
          setNotConfigured(true);
        }
      })
      .catch(() => setNotConfigured(true))
      .finally(() => setLoading(false));
  }, [orderId, createCheckout]);

  if (notConfigured) return <GatewayNotConfigured gateway="iyzico" />;

  return (
    <div>
      {loading && <div className="skeleton h-40 rounded-xl" aria-busy="true" />}
      <div ref={containerRef} />
    </div>
  );
}
