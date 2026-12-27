import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../utils/metaPixel';
import { trackGaPageView } from '../utils/analytics';

/**
 * A page view on arrival and on every in-site move: to Nagm's Meta pixel, and
 * to Google Analytics 4 (on the next tick, once the page has set its title).
 * Renders nothing.
 */
export default function MetaPixelPageViews() {
  const { pathname } = useLocation();
  useEffect(() => {
    trackPageView();
    const id = setTimeout(trackGaPageView, 0);
    return () => clearTimeout(id);
  }, [pathname]);
  return null;
}
