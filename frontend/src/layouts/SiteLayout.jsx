import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { ConsentBanner } from '../components/ConsentBanner.jsx';
import { Footer } from '../components/Footer.jsx';
import { MobileDock } from '../components/MobileDock.jsx';
import { Header } from '../components/Header.jsx';
import { WhatsAppButton } from '../components/WhatsAppButton.jsx';
import { trackPage } from '../services/analytics.js';

export function SiteLayout() {
  const { pathname } = useLocation();
  const main = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // Tell screen readers and analytics about the new page. Wait a tick for the title.
    main.current?.focus({ preventScroll: true });
    setTimeout(trackPage, 50);
  }, [pathname]);
  return (
    <>
      <a href="#main" className="sr-only z-[60] rounded bg-white px-4 py-3 font-medium text-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} className="outline-none"><Outlet /></main>
      <Footer />
      <WhatsAppButton />
      <MobileDock />
      <ConsentBanner />
      {/* Every directly opened page has the key "default"; tell them apart so #links are not overridden. */}
      <ScrollRestoration getKey={({ key, pathname, hash }) => (key === 'default' ? pathname + hash : key)} />
    </>
  );
}
