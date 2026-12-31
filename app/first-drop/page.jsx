import { ProductGrid } from '../product-grid';
import { FitGuide } from '../fit-guide';
import { pageMetadata } from '../../lib/seo';
import { checkoutSettings } from '../../lib/config.mjs';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'First Drop — 240 GSM Heavyweight Cotton Tees',
  description: 'Shop the SIVREN First Drop. Compare five solid colours, see the boxy oversized fit, and check garment measurements before ordering.',
  path: '/first-drop'
});

export default async function FirstDrop({ searchParams }) {
  const settings = checkoutSettings();
  const { view } = await searchParams;
  const modelView = view === 'men' || view === 'women' ? view : null;
  const heading = modelView === 'men' ? 'Men’s First Drop' : modelView === 'women' ? 'Women’s First Drop' : 'First Drop';
  return (
    <>
      <section className="drop-banner">
        <div className="shell drop-intro">
          <div>
            <h1>{heading}</h1>
            <p>The Heavyweight Tee. One boxy fit, five colours.</p>
          </div>
          <FitGuide />
        </div>
      </section>
      <section className="shell shelf drop-shelf" aria-label="First Drop tees">
        <ProductGrid modelView={modelView} />
        <p className="drop-note">{settings.open ? settings.dispatch : 'Preorders are currently closed.'}</p>
      </section>
    </>
  );
}
