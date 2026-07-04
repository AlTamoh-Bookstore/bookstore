import { GoogleLogin } from '@react-oauth/google';
import { useToast } from '@/components/ui/ToastProvider';
import { loginWithFacebook } from '@/lib/facebookSdk';
import { useSocialFacebookMutation, useSocialGoogleMutation } from '../authApi';
import type { Role } from '../types';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID || '';

export function SocialLoginButtons({ role, onSuccess }: { role: Role; onSuccess: () => void }) {
  const { showToast } = useToast();
  const [socialGoogle] = useSocialGoogleMutation();
  const [socialFacebook] = useSocialFacebookMutation();

  async function handleFacebookClick() {
    if (!facebookAppId) {
      showToast('تسجيل الدخول عبر Facebook غير مُفعّل بعد');
      return;
    }
    try {
      const accessToken = await loginWithFacebook(facebookAppId);
      await socialFacebook({ accessToken, role }).unwrap();
      onSuccess();
    } catch (err) {
      showToast((err as { data?: { message?: string } })?.data?.message || 'تعذر تسجيل الدخول عبر Facebook');
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 text-xs font-semibold text-[var(--surface-muted)]">
        <div className="h-px flex-1 bg-[var(--surface-border)]" />
        أو تابع عبر
        <div className="h-px flex-1 bg-[var(--surface-border)]" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {googleClientId ? (
          <div className="[&>div]:w-full">
            <GoogleLogin
              width="100%"
              text="continue_with"
              onSuccess={async (cred) => {
                if (!cred.credential) return;
                try {
                  await socialGoogle({ credential: cred.credential, role }).unwrap();
                  onSuccess();
                } catch (err) {
                  showToast((err as { data?: { message?: string } })?.data?.message || 'تعذر تسجيل الدخول عبر Google');
                }
              }}
              onError={() => showToast('تعذر تسجيل الدخول عبر Google')}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => showToast('تسجيل الدخول عبر Google غير مُفعّل بعد')}
            className="cursor-pointer rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-4 py-2.5 text-sm font-bold text-[var(--surface-text)]"
          >
            Google
          </button>
        )}

        <button
          type="button"
          onClick={handleFacebookClick}
          className="cursor-pointer rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-4 py-2.5 text-sm font-bold text-[var(--surface-text)]"
        >
          Facebook
        </button>
      </div>
    </div>
  );
}
