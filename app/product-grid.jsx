import Link from 'next/link';
import { price, products } from './catalog';

export function GarmentPhoto({ colour, view = 'garment', compact = false }) {
  const { name, backdrop } = products[colour];
  return (
    <figure className={`garment-photo garment-photo--${view}${compact ? ' garment-photo--compact' : ''}`}
      style={{ '--look-backdrop': backdrop }}>
      <img src={`/garment-${colour}.webp`} alt={compact ? '' : `${name} heavyweight tee, ${view === 'detail' ? 'fabric close-up' : 'standalone garment view'}`} draggable="false" />
    </figure>
  );
}

export function LookbookPhoto({ colour, view = 'model', compact = false, modelView }) {
  const { name, backdrop } = products[colour];
  const source = modelView ? `/runway-models/${modelView}-${colour}.webp` : `/runway-${colour}.webp`;
  return (
    <figure className={`collection-photo collection-photo--${view}${compact ? ' collection-photo--compact' : ''}`}
      style={{ '--look-backdrop': backdrop }}>
      <img src={source} alt={compact ? '' : `${name} heavyweight tee, ${view === 'model' ? 'on the lookbook model' : 'lookbook close-up'}`} draggable="false" />
    </figure>
  );
}

export function ProductGrid({ modelView } = {}) {
  return (
    <div className="product-grid">
      {Object.entries(products).map(([slug, { name, swatch }]) => (
        <Link className="product-card" href={`/product/${slug}`} key={slug}>
          {modelView ? <LookbookPhoto colour={slug} modelView={modelView} compact /> : <GarmentPhoto colour={slug} compact />}
          <div className="card-copy">
            <strong><span className="colour-dot" style={{ '--swatch': swatch }} aria-hidden="true" />{name}</strong>
            <span>The Heavyweight Tee</span>
            <span className="card-price">{price}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
