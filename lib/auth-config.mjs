const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

export function authSettings(env = process.env) {
  const production = env.NODE_ENV === 'production';
  let url;
  try {
    const parsed = new URL(env.SUPABASE_AUTH_URL);
    const loopback = loopbackHosts.has(parsed.hostname);
    if (parsed.origin === env.SUPABASE_AUTH_URL?.replace(/\/$/, '') &&
        (parsed.protocol === 'https:' || (!production && loopback && parsed.protocol === 'http:'))) {
      url = parsed.origin;
    }
  } catch {}
  const key = env.SUPABASE_AUTH_PUBLISHABLE_KEY?.trim();
  const publishable = key?.startsWith('sb_publishable_') && key.length > 'sb_publishable_'.length;
  let localAnon = false;
  if (!production && key?.startsWith('eyJ')) {
    try {
      localAnon = JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role === 'anon';
    } catch {}
  }
  const siteKey = env.TURNSTILE_SITE_KEY?.trim();
  const missing = [];
  if (!url) missing.push('SUPABASE_AUTH_URL');
  if (!publishable && !localAnon) missing.push('SUPABASE_AUTH_PUBLISHABLE_KEY');
  if (!siteKey) missing.push('TURNSTILE_SITE_KEY');
  const enabled = Boolean(url && (publishable || localAnon) && (siteKey || !production));
  return { url, key, siteKey, enabled, production, missing };
}

export function indianMobile(value) {
  if (typeof value !== 'string' || value.length > 24) return null;
  const match = /^(?:\+?91)?([6-9]\d{9})$/.exec(value.replace(/[\s()-]/g, ''));
  return match ? `+91${match[1]}` : null;
}

export function authDestination(value) {
  return ['/checkout', '/checkout/confirmation', '/account'].includes(value) ? value : '/account';
}

export function sameStoreOrigin(request, siteUrl, production = process.env.NODE_ENV === 'production') {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  if (siteUrl && origin === siteUrl) return true;
  if (production) return false;
  try {
    const url = new URL(request.url);
    const source = new URL(origin);
    // Next can normalize 127.0.0.1 to localhost when it constructs the request URL.
    return source.origin === origin && loopbackHosts.has(url.hostname) && loopbackHosts.has(source.hostname) &&
      source.port === url.port && source.protocol === url.protocol;
  } catch {
    return false;
  }
}
