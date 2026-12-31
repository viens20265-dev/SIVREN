'use client';

import Link from 'next/link';
import { formatPrice, groupBagItems, products } from '../catalog';
import { bagItemLimit, usePreviewStore } from '../store';

export function BagView({ settings }) {
  const { ready, bag, changeQuantity, removeVariant } = usePreviewStore();
  const atLimit = bag.length >= bagItemLimit;
  const unavailable = settings.open && bag.some(item => !settings.colours.includes(item.colour));
  const subtotal = formatPrice(settings.price * bag.length);
  const checkoutLabel = settings.open ? 'Checkout' : 'Review order';

  return <section className="bag-page" aria-labelledby="bag-heading">
    <div className="bag-heading">
      <h1 id="bag-heading">Your bag</h1>
      <Link href="/first-drop">Keep shopping</Link>
    </div>
    {!ready ? <p role="status">Loading your bag…</p> : !bag.length ? <p>Your bag is empty.</p> : (
      <div className="bag-layout">
        <ul className="bag-lines" aria-label="Bag items">
          {groupBagItems(bag).map(({ colour, size, quantity }) => {
            const variantName = `${products[colour].name}, size ${size}`;
            return <li key={`${colour}/${size}`} className="bag-line">
              <Link className="bag-product-photo" href={`/product/${colour}`} aria-label={`View ${products[colour].name}`}>
                <img src={`/bag-garments/${colour}.webp`} alt="" width={280} height={320} />
              </Link>
              <div className="bag-description">
                <Link href={`/product/${colour}`}>Heavyweight Tee</Link>
                <p>{products[colour].name} · Size {size}</p>
              </div>
              <div className="bag-actions">
                <div className="bag-quantity" role="group" aria-label={`Quantity for ${variantName}`}>
                  <button type="button" aria-label={`Decrease quantity for ${variantName}`} disabled={quantity <= 1}
                    onClick={() => changeQuantity(colour, size, -1)}>−</button>
                  <span aria-live="polite">{quantity}</span>
                  <button type="button" aria-label={`Increase quantity for ${variantName}`} disabled={atLimit}
                    onClick={() => changeQuantity(colour, size, 1)}>+</button>
                </div>
                <button className="quiet bag-remove" type="button" aria-label={`Remove ${variantName}`}
                  onClick={() => removeVariant(colour, size)}>Remove</button>
              </div>
              <strong className="bag-line-price">{formatPrice(settings.price * quantity)}</strong>
            </li>;
          })}
        </ul>
        <section className="bag-summary" aria-label="Order summary">
          <dl>
            <div className="bag-total"><dt>Subtotal</dt><dd>{subtotal}</dd></div>
          </dl>
          <p className="bag-note">Delivery calculated at checkout.</p>
          {atLimit && <p className="bag-note" role="status">Up to {bagItemLimit} tees per order.</p>}
          {unavailable && <p role="status">Remove unavailable colours to continue.</p>}
          {unavailable || bag.length > bagItemLimit ? (
            <button className="primary" type="button" disabled>{checkoutLabel}</button>
          ) : <Link className="primary" href="/checkout" prefetch={false}>{checkoutLabel}</Link>}
        </section>
      </div>
    )}
  </section>;
}
