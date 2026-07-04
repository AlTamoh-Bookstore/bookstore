// Minimal loader for the Facebook JS SDK, loaded lazily only when the user
// clicks "continue with Facebook" — avoids paying the script cost up front.
declare global {
  interface Window {
    FB?: {
      init: (opts: { appId: string; cookie: boolean; xfbml: boolean; version: string }) => void;
      login: (
        cb: (response: { authResponse?: { accessToken: string } | null; status: string }) => void,
        opts: { scope: string },
      ) => void;
    };
    fbAsyncInit?: () => void;
  }
}

let loadPromise: Promise<void> | null = null;

function loadSdk(appId: string): Promise<void> {
  if (window.FB) return Promise.resolve();
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve) => {
    window.fbAsyncInit = () => {
      window.FB?.init({ appId, cookie: true, xfbml: false, version: 'v21.0' });
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  });
  return loadPromise;
}

export async function loginWithFacebook(appId: string): Promise<string> {
  await loadSdk(appId);
  return new Promise((resolve, reject) => {
    window.FB?.login(
      (response) => {
        if (response.authResponse?.accessToken) resolve(response.authResponse.accessToken);
        else reject(new Error('تم إلغاء تسجيل الدخول عبر Facebook'));
      },
      { scope: 'email,public_profile' },
    );
  });
}
