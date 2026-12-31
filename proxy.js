import { NextResponse } from 'next/server';
import { adminAllowed, adminDenied } from './lib/admin.mjs';
import { customerAuth, hasCustomerCookie, privateHeaders } from './lib/customer-auth';

export async function proxy(request) {
  const path = request.nextUrl.pathname;
  if (['/admin', '/api/admin'].some(prefix => path === prefix || path.startsWith(`${prefix}/`))) {
    return adminAllowed(request.headers.get('authorization')) ? NextResponse.next() : adminDenied();
  }

  let response = NextResponse.next();
  if (hasCustomerCookie(request.cookies.getAll())) {
    const auth = customerAuth(() => request.cookies.getAll(), values => {
      for (const { name, value } of values) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of values) response.cookies.set(name, value, options);
    });
    if (auth) await auth.auth.getClaims();
  }
  response.headers.set('Cache-Control', privateHeaders['Cache-Control']);
  return response;
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*', '/sign-in', '/account', '/checkout/:path*'] };
