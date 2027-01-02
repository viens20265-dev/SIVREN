import { ProductGrid } from '../product-grid';
import { FitGuide } from '../fit-guide';
import { pageMetadata } from '../../lib/seo';
import { checkoutSettings } from '../../lib/config.mjs';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'The Collection — 240 GSM Heavyweight Cotton Tees',
  description: 'Shop the SIVREN collection. Compare five solid colours, see the boxy oversized fit, and check garment measurements before ordering.',
  path: '/first-drop'
});

const banners = {
  men: {
    heading: 'Men’s Collection',
    eyebrow: 'Men · 240 GSM',
    lead: 'Boxy oversized fit with dropped shoulders and structured drape.',
    src: '/men-banner.jpg',
    alt: 'Male model wearing a Slate SIVREN heavyweight boxy oversized tee and washed charcoal trousers beside a sunlit concrete column',
    variant: 'men'
  },
  women: {
    heading: 'Women’s Collection',
    eyebrow: 'Women · 240 GSM',
    lead: 'Relaxed boxy cut with generous sleeves and a crisp ribbed neckline.',
    src: '/women-banner.jpg',
    alt: 'Female model wearing a Bone White SIVREN heavyweight boxy oversized tee and cream linen trousers in warm morning daylight',
    variant: 'women'
  },
  all: {
    heading: 'The Collection',
    eyebrow: '240 GSM · Five Solid Colours',
    lead: 'The Heavyweight Tee. One boxy fit, dropped shoulders, made in India.',
    src: '/collection-page-banner.jpg',
    alt: 'Overhead view of five folded SIVREN heavyweight cotton tees in Bone White, Soft Sage, Dusty Taupe, Slate, and Washed Charcoal on a travertine bench',
    variant: 'collection'
  }
};

export default async function FirstDrop({ searchParams }) {
  const settings = checkoutSettings();
  const { view } = await searchParams;
  const modelView = view === 'men' || view === 'women' ? view : null;
  const banner = banners[modelView ?? 'all'];
  return (
    <>
      <section className={`editorial-banner editorial-banner--collection editorial-banner--${banner.variant}`} aria-labelledby="collection-banner-title">
        <div className="editorial-banner-media">
          <img src={banner.src} width={1344} height={756} alt={banner.alt} />
        </div>
        <div className="editorial-banner-content">
          <div className="shell">
            <div className="editorial-banner-copy">
              <p className="editorial-eyebrow">{banner.eyebrow}</p>
              <h1 id="collection-banner-title">{banner.heading}</h1>
              <p className="editorial-lead">{banner.lead}</p>
              <FitGuide />
            </div>
          </div>
        </div>
      </section>
      <section className="shell shelf drop-shelf" aria-label="Collection tees">
        <ProductGrid modelView={modelView} />
        <p className="drop-note">{settings.open ? settings.dispatch : 'Preorders are currently closed.'}</p>
      </section>
    </>
  );
}
