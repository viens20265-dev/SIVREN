import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentCustomer } from '../../lib/customer-auth';
import { RequestError } from '../../lib/orders.mjs';
import { SignOut } from './sign-out';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Account', robots: { index: false, follow: false } };

export default async function AccountPage() {
  let customer;
  let message;
  try {
    customer = await currentCustomer();
  } catch (error) {
    if (!(error instanceof RequestError)) throw error;
    message = error.message;
  }
  if (!customer && !message) redirect('/sign-in');

  return <section className="shell account-shell">
    <Link className="back" href="/first-drop">← Back to shopping</Link>
    <div className="checkout-card account-card">
      <h1>Your account</h1>
      {customer ? <>
        <div className="verified-mobile"><strong>Verified mobile</strong><span>{customer.phone}</span></div>
        <SignOut />
      </> : <p className="status" role="status">{message}</p>}
    </div>
  </section>;
}
