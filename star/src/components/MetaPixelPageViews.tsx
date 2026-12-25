import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../utils/metaPixel';

/** A PageView to Nagm's pixel on arrival and on every in-site move. Renders nothing. */
export default function MetaPixelPageViews() {
  const { pathname } = useLocation();
  useEffect(() => { trackPageView(); }, [pathname]);
  return null;
}
