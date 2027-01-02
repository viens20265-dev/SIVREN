import Link from 'next/link';
import { PreviewProvider, StoreHeader } from './store';
import { products } from './catalog';
import '@fontsource-variable/instrument-sans';
import './styles.css';
import './runway.css';
import './commerce.css';
import { storefrontConfig } from '../lib/config.mjs';

export const metadata = {
  title: { default: 'SIVREN — The Collection', template: '%s | SIVREN' },
  description: 'Discover SIVREN heavyweight, boxy-fit T-shirts. Based in Gwalior, India.',
  robots: { index: storefrontConfig().index, follow: storefrontConfig().index }
};

export default function RootLayout({ children }) {
  const supportEmail = process.env.SUPPORT_EMAIL?.trim();
  const pickupAddress = process.env.PICKUP_ADDRESS?.trim() || 'Gwalior, India';
  const year = new Date().getFullYear();
  return (
    <html lang="en-IN">
      <body>
        <PreviewProvider>
          <StoreHeader />
          <main id="main">{children}</main>
          <footer className="site-footer">
            <div className="shell">
              <div className="site-footer-grid">
                <div className="site-footer-brand">
                  <Link href="/" className="wordmark">SIVREN</Link>
                  <p>Heavyweight 240 GSM combed-cotton tees. One boxy fit, dropped shoulders, made in India.</p>
                  <span className="site-footer-meta">{pickupAddress}</span>
                </div>
                <nav className="site-footer-col" aria-label="Shop links">
                  <h3>Shop</h3>
                  <ul>
                    <li><Link href="/first-drop">The Collection</Link></li>
                    {Object.entries(products).map(([slug, { name }]) => (
                      <li key={slug}><Link href={`/product/${slug}`}>{name}</Link></li>
                    ))}
                  </ul>
                </nav>
                <nav className="site-footer-col" aria-label="Support links">
                  <h3>Support</h3>
                  <ul>
                    <li><Link href="/policies">Store policies</Link></li>
                    <li><Link href="/bag">Your bag</Link></li>
                    <li><Link href="/account">Account</Link></li>
                    <li><Link href="/sign-in">Sign in</Link></li>
                  </ul>
                </nav>
                <div className="site-footer-col">
                  <h3>Contact</h3>
                  <ul>
                    {supportEmail && <li><a href={`mailto:${supportEmail}`}>{supportEmail}</a></li>}
                    <li><span>Pan-India delivery &amp; Gwalior pickup</span></li>
                    <li><Link href="/policies">Delivery, returns &amp; privacy</Link></li>
                  </ul>
                </div>
              </div>
              <div className="site-footer-bottom">
                <p>© {year} SIVREN. All rights reserved.</p>
                <p>240 GSM Cotton · Made in India</p>
              </div>
            </div>
          </footer>
        </PreviewProvider>
      </body>
    </html>
  );
}
