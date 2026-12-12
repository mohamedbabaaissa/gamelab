import { useEffect, useRef } from 'react';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading;
const loadTurnstile = () => {
  loading ||= new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.turnstile);
    script.onerror = () => { loading = undefined; reject(new Error('Turnstile failed to load')); };
    document.head.appendChild(script);
  });
  return loading;
};

/** Cloudflare Turnstile widget. Calls onToken(token) when solved and onToken('') when it expires or fails. */
export default function Turnstile({ siteKey, onToken, resetSignal = 0 }) {
  const container = useRef(null);
  const widgetId = useRef(null);
  const callback = useRef(onToken);
  useEffect(() => { callback.current = onToken; }, [onToken]);

  useEffect(() => {
    let active = true;
    loadTurnstile()
      .then((turnstile) => {
        if (!active || !container.current) return;
        widgetId.current = turnstile.render(container.current, {
          sitekey: siteKey,
          callback: (token) => callback.current(token),
          'expired-callback': () => callback.current(''),
          'error-callback': () => callback.current(''),
        });
      })
      .catch(() => callback.current(''));
    return () => {
      active = false;
      if (widgetId.current !== null && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetSignal && widgetId.current !== null && window.turnstile) {
      window.turnstile.reset(widgetId.current);
      callback.current('');
    }
  }, [resetSignal]);

  return <div ref={container} className="co-turnstile" />;
}
