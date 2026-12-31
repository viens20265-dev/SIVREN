import Link from 'next/link';
import { redirect } from 'next/navigation';
import { authDestination, authSettings } from '../../lib/auth-config.mjs';
import { currentCustomer } from '../../lib/customer-auth';
import { RequestError } from '../../lib/orders.mjs';
import { SignInForm } from './sign-in-form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in', robots: { index: false, follow: false } };

export default async function SignInPage({ searchParams }) {
  const next = authDestination((await searchParams).next);
  const settings = authSettings();
  let available = settings.enabled;
  try {
    if (await currentCustomer()) redirect(next);
  } catch (error) {
    if (!(error instanceof RequestError)) throw error;
    available = false;
  }

  return <section className="shell account-shell">
    <Link className="back" href="/first-drop">← Back to shopping</Link>
    <div className="checkout-card account-card">
      <SignInForm next={next} available={available} siteKey={settings.siteKey} />
    </div>
  </section>;
}
