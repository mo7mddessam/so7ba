import { useEffect, useRef, useState } from 'react';

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SRC = 'https://accounts.google.com/gsi/client';

function loadScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector(`script[src="${SRC}"]`);
    if (existing) { existing.addEventListener('load', resolve); return undefined; }
    const s = document.createElement('script');
    s.src = SRC; s.async = true; s.defer = true;
    s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
    return undefined;
  });
}

// Renders Google's official button. Hidden when VITE_GOOGLE_CLIENT_ID is not configured.
export default function GoogleButton({ onToken, onError }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;
    let cancelled = false;
    loadScript().then(() => {
      if (cancelled || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (res) => onToken(res.credential),
      });
      window.google.accounts.id.renderButton(ref.current, {
        theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'filled_black' : 'outline',
        size: 'large', shape: 'pill', text: 'continue_with', locale: 'ar', width: ref.current.offsetWidth || 320,
      });
    }).catch(() => { setFailed(true); onError?.('تعذر تحميل تسجيل الدخول بجوجل'); });
    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!GOOGLE_CLIENT_ID || failed) return null;
  return (
    <>
      <div className="divider">أو</div>
      <div ref={ref} style={{ display: 'flex', justifyContent: 'center', minHeight: 44 }} />
    </>
  );
}
