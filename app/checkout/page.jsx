import { LiveCheckout } from './live-checkout';
import { checkoutSettings } from '../../lib/config.mjs';
import { currentCustomer } from '../../lib/customer-auth';
import { RequestError } from '../../lib/orders.mjs';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export const metadata = { title: 'Checkout', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  const settings = checkoutSettings();
  let customer = null;
  if (settings.open) {
    try {
      customer = await currentCustomer();
    } catch (error) {
      if (!(error instanceof RequestError)) throw error;
      return <section className="shell checkout">
        <Link href="/first-drop" className="back">← Back to shopping</Link>
        <div className="checkout-card"><h1>Checkout</h1><p role="status">{error.message}</p></div>
      </section>;
    }
    if (!customer) redirect('/sign-in?next=/checkout');
  }
  return <LiveCheckout settings={settings} customer={customer} />;
}
