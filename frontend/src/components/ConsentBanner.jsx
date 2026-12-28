import { useEffect, useState } from 'react';
import { AppLink } from './AppLink.jsx';
import { analyticsConfigured, readConsent, saveConsent, startAnalytics } from '../services/analytics.js';

export function ConsentBanner() {
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!analyticsConfigured) return;
    const choice = readConsent();
    if (choice === 'granted') startAnalytics();
    else if (!choice) setAsk(true);
  }, []);
  if (!ask) return null;
  const choose = (value) => () => {
    saveConsent(value);
    setAsk(false);
  };
  return (
    <section aria-label="Analytics consent" className="fixed inset-x-4 bottom-28 lg:bottom-4 z-40 mx-auto max-w-2xl rounded-(--radius-panel) bg-white p-5 text-ink shadow-[0_20px_60px_-10px_rgb(7_20_38/0.5)] sm:flex sm:items-center sm:gap-6">
      <p className="text-[0.95rem] leading-relaxed">May we use Google Analytics to see which pages are useful? Nothing is loaded unless you agree. <AppLink to="/privacy-policy#analytics" className="link">Details</AppLink></p>
      <div className="mt-4 flex shrink-0 gap-3 sm:mt-0">
        <button type="button" onClick={choose('denied')} className="btn btn-ghost min-h-11 px-4 py-2">No, thanks</button>
        <button type="button" onClick={choose('granted')} className="btn btn-ghost min-h-11 px-4 py-2">Allow</button>
      </div>
    </section>
  );
}
