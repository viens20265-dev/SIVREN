'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { price, products, sizes } from './catalog';
import { GarmentPhoto, LookbookPhoto } from './product-grid';
import { RunwayLookbook } from './runway-lookbook';
import { FitGuide } from './fit-guide';

const StoreContext = createContext(null);
const sessionKey = 'sivren-store';
export const bagItemLimit = 10;

export function usePreviewStore() {
  return useContext(StoreContext);
}

function readItems(items) {
  return Array.isArray(items)
    ? items.filter(item => item && Object.hasOwn(products, item.colour) && sizes.includes(item.size))
    : [];
}

function Modal({ dialogRef, title, children, sheet = false, sideOnDesktop = false, revealed,
  onRequestClose, onTransitionEnd }) {
  const layout = sheet ? `sheet${sideOnDesktop ? ' desktop-drawer' : ''}` : 'modal';
  return (
    <dialog ref={dialogRef} className={layout} aria-label={title} data-revealed={revealed}
      onKeyDownCapture={onRequestClose ? event => {
        if (event.key !== 'Escape' || event.target.closest('dialog') !== event.currentTarget) return;
        event.preventDefault();
        event.stopPropagation();
        onRequestClose();
      } : undefined}
      onTransitionEnd={onTransitionEnd} onCancel={onRequestClose ? event => {
        event.preventDefault();
        onRequestClose();
      } : undefined}>
      <div className="dialog-head">
        <h2>{title}</h2>
        {onRequestClose ? (
          <button type="button" className="quiet" aria-label={`Close ${title}`} onClick={() => onRequestClose()}>Close</button>
        ) : (
          <form method="dialog"><button className="quiet" aria-label={`Close ${title}`}>Close</button></form>
        )}
      </div>
      {children}
    </dialog>
  );
}

export function PreviewProvider({ children }) {
  const [session, setSession] = useState({ bag: [], completed: [] });
  const [ready, setReady] = useState(false);
  const { bag } = session;
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
      setSession({ bag: readItems(saved?.bag), completed: Array.isArray(saved?.completed) ? saved.completed : [] });
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try { sessionStorage.setItem(sessionKey, JSON.stringify(session)); } catch {}
    }
  }, [ready, session]);

  const changeQuantity = useCallback((colour, size, change) => {
    setSession(current => {
      if (change === 1) {
        if (current.bag.length >= bagItemLimit) return current;
        return { ...current, bag: [...current.bag, { colour, size }] };
      }
      const index = current.bag.findIndex(item => item.colour === colour && item.size === size);
      if (index < 0) return current;
      return { ...current, bag: current.bag.filter((_, itemIndex) => itemIndex !== index) };
    });
  }, []);

  function removeVariant(colour, size) {
    setSession(current => ({
      ...current,
      bag: current.bag.filter(item => item.colour !== colour || item.size !== size)
    }));
  }

  const completeOrder = useCallback((id, items) => {
    setSession(current => {
      if (current.completed?.includes(id)) return current;
      const counts = new Map(items.map(item => [`${item.colour}/${item.size}`, item.quantity]));
      const bag = current.bag.filter(item => {
        const key = `${item.colour}/${item.size}`;
        const count = counts.get(key);
        if (!count) return true;
        counts.set(key, count - 1);
        return false;
      });
      return { ...current, bag, completed: [...(current.completed || []), id] };
    });
  }, []);

  return (
    <StoreContext.Provider value={{ ready, bag, completeOrder, count: bag.length, changeQuantity, removeVariant }}>
      {children}
    </StoreContext.Provider>
  );
}

export function StoreHeader() {
  const { count } = useContext(StoreContext);
  const [expanded, setExpanded] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const menu = useRef(null);
  const menuButton = useRef(null);
  const returnFocus = useRef(true);
  const path = usePathname();
  useEffect(() => {
    function closeOnHistoryChange() {
      if (!menu.current?.open) return;
      returnFocus.current = false;
      menu.current.close();
    }
    window.addEventListener('popstate', closeOnHistoryChange);
    return () => window.removeEventListener('popstate', closeOnHistoryChange);
  }, []);

  useEffect(() => {
    const request = new AbortController();
    fetch('/api/auth', { cache: 'no-store', signal: request.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (!request.signal.aborted) setSignedIn(Boolean(data?.signedIn)); })
      .catch(() => {});
    return () => request.abort();
  }, [path]);

  function openMenu() {
    returnFocus.current = true;
    menu.current.showModal();
    setExpanded(true);
  }

  function followMenuLink() {
    returnFocus.current = false;
    menu.current.close();
  }

  return (
    <header className="site-header">
      <div className="shell bar">
        <button ref={menuButton} className="quiet menu-trigger" aria-haspopup="dialog" aria-expanded={expanded}
          aria-controls="site-menu" onClick={openMenu}>Menu</button>
        <Link className="wordmark" href="/">SIVREN</Link>
        <div className="header-actions">
          <Link className="quiet header-account" href={signedIn ? '/account' : '/sign-in'} prefetch={false}>
            {signedIn ? 'Account' : 'Sign in'}
          </Link>
          <Link className="quiet bag-button" href="/bag" aria-current={path === '/bag' ? 'page' : undefined}>Bag <span>{count}</span></Link>
        </div>
      </div>
      <dialog ref={menu} className="store-drawer" id="site-menu" aria-labelledby="store-menu-title"
        onClose={() => {
          setExpanded(false);
          if (returnFocus.current) menuButton.current?.focus({ preventScroll: true });
        }}
        onKeyDown={event => {
          if (event.key !== 'Escape' || event.target.closest('dialog') !== event.currentTarget) return;
          event.preventDefault();
          menu.current.close();
        }}
        onClick={event => {
          if (event.target === event.currentTarget) menu.current.close();
        }}>
        <div className="store-drawer-content">
          <div className="dialog-head">
            <h2 id="store-menu-title">Menu</h2>
            <form method="dialog"><button className="quiet" aria-label="Close menu">Close</button></form>
          </div>
          <nav className="store-drawer-nav" aria-label="Store">
            <div className="store-drawer-collection">
              <Link href="/first-drop?view=men" onNavigate={followMenuLink}>Men</Link>
              <Link href="/first-drop?view=women" onNavigate={followMenuLink}>Women</Link>
            </div>
            <Link href="/" onNavigate={followMenuLink}>Home</Link>
            <Link href="/first-drop" onNavigate={followMenuLink}>The Collection</Link>
            <FitGuide className="quiet" />
            <Link href="/checkout/confirmation" prefetch={false} onNavigate={followMenuLink}>Order Status</Link>
          </nav>
        </div>
      </dialog>
    </header>
  );
}

function Sizes({ selected, onSelect }) {
  return (
    <fieldset className="sizes">
      <legend>Select size</legend>
      {sizes.map(size => <button key={size} type="button" className="chip" aria-pressed={selected === size} onClick={() => onSelect(size)}>{size}</button>)}
    </fieldset>
  );
}

export function Campaign({ settings }) {
  const [colour, setColour] = useState('chalk-white');
  const [shopPhase, setShopPhase] = useState('closed');
  const [size, setSize] = useState('');
  const [error, setError] = useState(false);
  const canAdd = !settings.open || settings.colours.includes(colour);
  const sheet = useRef(null);
  const pendingClose = useRef(null);
  const router = useRouter();
  const { ready, count, changeQuantity } = useContext(StoreContext);

  useEffect(() => () => clearTimeout(pendingClose.current?.timer), []);

  function openShop() {
    if (sheet.current.open) return;
    setSize('');
    setError(false);
    sheet.current.showModal();
    // Let the browser resolve the offscreen starting position before moving both views.
    sheet.current.getBoundingClientRect();
    setShopPhase('open');
  }

  function finishClose() {
    const close = pendingClose.current;
    if (!close) return;
    pendingClose.current = null;
    clearTimeout(close.timer);
    setShopPhase('closed');
    sheet.current.close();
    close.after?.();
  }

  function closeShop(after) {
    if (!sheet.current.open || pendingClose.current) return;
    pendingClose.current = { after };
    setShopPhase('closing');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishClose();
    } else {
      pendingClose.current.timer = setTimeout(finishClose, 760);
    }
  }

  return (
    <>
      <RunwayLookbook colour={colour} zoomed={shopPhase === 'open'} shopMotion={shopPhase !== 'closed'} onColour={setColour} onShop={openShop} />
      <Modal dialogRef={sheet} title="The Heavyweight Tee" sheet sideOnDesktop revealed={shopPhase === 'open'}
        onRequestClose={() => closeShop()}
        onTransitionEnd={event => {
          if (event.target === sheet.current && !event.pseudoElement && event.propertyName === 'transform') finishClose();
        }}>
        <div className="sheet-summary">
          <GarmentPhoto colour={colour} compact />
          <div><p>{products[colour].name}</p><strong className="price">{price}</strong></div>
        </div>
        <div className="size-picker">
          <Sizes selected={size} onSelect={value => { setSize(value); setError(false); }} />
          <FitGuide />
        </div>
        <p className="status" role="status">{error ? 'Choose a size to continue.' : ''}</p>
        <button className="primary" disabled={!canAdd || !ready} onClick={() => {
          if (count < bagItemLimit && !size) { setError(true); sheet.current.querySelector('.sizes button').focus(); return; }
          closeShop(() => {
            if (count < bagItemLimit) changeQuantity(colour, size, 1);
            router.push('/bag');
          });
        }}>{!canAdd ? 'Unavailable' : count >= bagItemLimit ? 'View bag' : 'Add to bag'}</button>
        <Link className="detail-link" href={`/product/${colour}`} onNavigate={event => {
          event.preventDefault();
          closeShop(() => router.push(`/product/${colour}`));
        }}>View full product details</Link>
      </Modal>
    </>
  );
}

export function ProductView({ colour, settings }) {
  const [view, setView] = useState('garment');
  const [size, setSize] = useState('');
  const [error, setError] = useState(false);
  const details = useRef(null);
  const { ready, count, changeQuantity } = useContext(StoreContext);
  const router = useRouter();
  const available = settings.open && settings.colours.includes(colour);
  const canAdd = !settings.open || available;

  return (
    <>
      <div className="shell">
        <Link href="/first-drop" className="back">← The Collection</Link>
        <section className="product-layout product-refined">
          <div>
            {view === 'model' ? <LookbookPhoto colour={colour} /> : <GarmentPhoto colour={colour} view={view} />}
            <div className="chips gallery-views" role="group" aria-label="Product photo view">
              {[['garment', 'Tee'], ['model', 'On model'], ['detail', 'Tee close-up']].map(([id, label]) => <button className="chip" key={id} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
            </div>
          </div>
          <div className="product-copy" ref={details}>
            <span className="badge">{available ? 'Preorder' : 'The Collection'}</span>
            <h1>The Heavyweight Tee</h1>
            <strong className="price">{price}</strong>
            <p>240 GSM combed cotton · Boxy fit · Made in India</p>
            <strong>Colour · {products[colour].name}</strong>
            <div className="runway-colours product-colours" aria-label="Available colours">
              {Object.entries(products).map(([slug, { name, swatch }]) => (
                <Link className="colour-option" key={slug} href={`/product/${slug}`} style={{ '--swatch': swatch }}
                  aria-label={name} title={name} aria-current={colour === slug ? 'page' : undefined} />
              ))}
            </div>
            <div className="size-picker">
              <Sizes selected={size} onSelect={value => { setSize(value); setError(false); }} />
              <FitGuide />
            </div>
            <p className="status" role="status">{error ? 'Choose a size to continue.' : ''}</p>
            {settings.open && <p className="notice">{available ? settings.dispatch : 'This colour is unavailable.'}</p>}
            <details><summary>Delivery, pickup &amp; exchanges</summary><p><Link href="/policies">View store policies</Link></p></details>
          </div>
        </section>
      </div>
      <section className="editorial-banner editorial-banner--fabric" aria-labelledby="product-fabric-title">
        <div className="editorial-banner-media">
          <img src="/fabric-banner.jpg" width={1344} height={756}
            alt="Close-up of layered 240 GSM combed-cotton jersey tees showing thick ribbed collars" />
        </div>
        <div className="editorial-banner-content">
          <div className="shell">
            <div className="editorial-banner-copy">
              <p className="editorial-eyebrow">Fabric &amp; Craft</p>
              <h2 id="product-fabric-title">240 GSM combed cotton.</h2>
              <p className="editorial-lead">Structured jersey knit with a dense ribbed neckline designed to hold its drape over time.</p>
            </div>
          </div>
        </div>
      </section>
      <div className="sticky"><div className="shell buy-bar">
        <div><strong className="price">{price}</strong><p className="buy-colour">{products[colour].name}{size ? ` · ${size}` : ''}</p></div>
        <button className="primary" disabled={!canAdd || !ready} onClick={() => {
          if (count < bagItemLimit && !size) { setError(true); details.current.querySelector('.sizes button').focus(); return; }
          if (count < bagItemLimit) changeQuantity(colour, size, 1);
          router.push('/bag');
        }}>{!canAdd ? 'Unavailable' : count >= bagItemLimit ? 'View bag' : 'Add to bag'}</button>
      </div></div>
    </>
  );
}
