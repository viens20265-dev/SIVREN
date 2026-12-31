import { checkoutSettings } from '../../lib/config.mjs';
import { BagView } from './bag-view';

export const metadata = { title: 'Your bag', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function BagPage() {
  return <BagView settings={checkoutSettings()} />;
}
