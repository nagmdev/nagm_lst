import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../utils/metaPixel';
import { watchGaPageViews } from '../utils/analytics';

/**
 * A page view on arrival and on every in-site move: to Nagm's Meta pixel
 * here, and to Google Analytics 4 from the address itself (watchGaPageViews,
 * which says why). Renders nothing.
 */
export default function MetaPixelPageViews() {
  const { pathname } = useLocation();
  useEffect(() => { watchGaPageViews(); }, []);
  useEffect(() => { trackPageView(); }, [pathname]);
  return null;
}
