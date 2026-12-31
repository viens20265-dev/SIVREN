import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { authSettings, indianMobile } from './auth-config.mjs';
import { RequestError } from './orders.mjs';

const cookieName = 'sivren-customer';

export function customerAuth(getAll, setAll) {
  const settings = authSettings();
  if (!settings.enabled) return null;
  return createServerClient(settings.url, settings.key, {
    cookieOptions: {
      name: settings.production ? `__Host-${cookieName}` : cookieName,
      path: '/',
      httpOnly: true,
      secure: settings.production,
      sameSite: 'lax'
    },
    cookies: { getAll, setAll },
    global: {
      fetch(input, options) {
        const timeout = AbortSignal.timeout(8000);
        const signal = options?.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
        return fetch(input, { ...options, cache: 'no-store', signal });
      }
    }
  });
}

export function hasCustomerCookie(cookies) {
  const name = authSettings().production ? `__Host-${cookieName}` : cookieName;
  return cookies.some(cookie => cookie.value && (cookie.name === name || cookie.name.startsWith(`${name}.`)));
}

export async function routeCustomerAuth() {
  const jar = await cookies();
  return customerAuth(() => jar.getAll(), values => {
    for (const { name, value, options } of values) jar.set(name, value, options);
  });
}

export function confirmedCustomer(user) {
  const phone = indianMobile(user?.phone);
  return user?.id && user.phone_confirmed_at && phone ? { id: user.id, phone } : null;
}

export async function currentCustomer({ writable = false } = {}) {
  const jar = await cookies();
  if (!hasCustomerCookie(jar.getAll())) return null;
  const client = writable ? await routeCustomerAuth() : customerAuth(() => jar.getAll(), () => {});
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error) {
    if (error.name === 'AuthRetryableFetchError' || error.status >= 500) {
      throw new RequestError('Sign-in is temporarily unavailable. Please try again.', 503);
    }
    return null;
  }
  return confirmedCustomer(data?.user);
}

export const privateHeaders = { 'Cache-Control': 'private, no-store' };
