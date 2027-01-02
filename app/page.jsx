import Link from 'next/link';
import { Campaign } from './store';
import { ProductGrid } from './product-grid';
import { checkoutSettings, storefrontConfig } from '../lib/config.mjs';
import { JsonLd, pageMetadata } from '../lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'SIVREN — Heavyweight Oversized T-Shirts in India',
  description: 'Explore the SIVREN collection of 240 GSM combed-cotton tees. One boxy fit with dropped shoulders, in five solid colours.',
  path: '/'
});

export default function Home() {
  const { siteUrl } = storefrontConfig();
  return (
    <>
      {siteUrl && <JsonLd value={{ '@context': 'https://schema.org', '@type': 'Organization', name: 'SIVREN', url: siteUrl }} />}
      <Campaign settings={checkoutSettings()} />
      <div className="spec-strip"><span>240 GSM cotton</span><span>Boxy fit</span><span>Made in India</span></div>
      <section className="shell shelf" aria-labelledby="drop-title">
        <div className="section-heading"><h2 id="drop-title">Shop the collection</h2><Link href="/first-drop">View all</Link></div>
        <ProductGrid />
      </section>
      <div className="shell editorial-stack">
        <section className="editorial-banner editorial-banner--framed" aria-labelledby="editorial-banner-title">
          <div className="editorial-banner-media">
            <img src="/editorial-banner.jpg" width={1344} height={756}
              alt="Heavyweight SIVREN oversized tees in five earthy tones beside a studio model wearing Washed Charcoal" />
          </div>
          <div className="editorial-banner-content">
            <div className="editorial-banner-copy">
              <p className="editorial-eyebrow">The Collection · 240 GSM</p>
              <h2 id="editorial-banner-title">Built to drape.<br />Made to stay.</h2>
              <p className="editorial-lead">One boxy oversized silhouette, cut from combed heavyweight cotton in five grounded tones.</p>
              <Link className="primary editorial-cta" href="/first-drop">Explore the Collection</Link>
            </div>
          </div>
        </section>

        <section className="editorial-split" aria-labelledby="fabric-banner-title">
          <div className="editorial-split-copy">
            <p className="editorial-eyebrow">Fabric &amp; Craft</p>
            <h2 id="fabric-banner-title">Dense knit.<br />Thick ribbed collar.</h2>
            <p className="editorial-lead">Substantial 240 GSM combed cotton that holds its shape wear after wear, finished with a clean structured neckline.</p>
          </div>
          <div className="editorial-split-media">
            <img src="/fabric-banner.jpg" width={1344} height={756}
              alt="Close-up of folded 240 GSM combed-cotton jersey tees in Soft Sage, Washed Charcoal, and Bone White showing thick ribbed collars" />
          </div>
        </section>

        <section className="editorial-banner editorial-banner--framed editorial-banner--silhouette" aria-labelledby="silhouette-banner-title">
          <div className="editorial-banner-media">
            <img src="/silhouette-banner.jpg" width={1344} height={756}
              alt="Two models wearing SIVREN oversized boxy tees in Bone White and Soft Sage with dropped shoulders" />
          </div>
          <div className="editorial-banner-content">
            <div className="editorial-banner-copy">
              <p className="editorial-eyebrow">Unisex Fit</p>
              <h2 id="silhouette-banner-title">One boxy fit.<br />Men &amp; women.</h2>
              <p className="editorial-lead">Dropped shoulders and generous sleeves designed to fall cleanly across every frame.</p>
              <div className="editorial-actions">
                <Link className="primary editorial-cta" href="/first-drop?view=men">Shop Men</Link>
                <Link className="editorial-cta editorial-cta--ghost" href="/first-drop?view=women">Shop Women</Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
