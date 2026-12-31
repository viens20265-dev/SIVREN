import { authSettings, indianMobile, sameStoreOrigin } from '../../../lib/auth-config.mjs';
import { confirmedCustomer, currentCustomer, privateHeaders, routeCustomerAuth } from '../../../lib/customer-auth';
import { storefrontConfig } from '../../../lib/config.mjs';
import { errorResponse, readJson, RequestError } from '../../../lib/orders.mjs';

export async function GET() {
  try {
    const customer = await currentCustomer({ writable: true });
    return Response.json({ signedIn: Boolean(customer) }, { headers: privateHeaders });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    if (!sameStoreOrigin(request, storefrontConfig().siteUrl)) throw new RequestError('Invalid origin.', 403);
    const client = await routeCustomerAuth();
    if (!client) throw new RequestError('Mobile sign-in is temporarily unavailable.', 503);
    const { json } = await readJson(request, 4096);
    if (json?.action === 'sign-out') {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error && error.name !== 'AuthSessionMissingError') throw new RequestError('Sign-out is temporarily unavailable. Please try again.', 503);
      return Response.json({ signedIn: false }, { headers: privateHeaders });
    }
    if (!['send', 'verify'].includes(json?.action)) throw new RequestError('Invalid request.');
    const phone = indianMobile(json.phone);
    if (!phone) throw new RequestError('Enter a valid Indian mobile number.');

    if (json.action === 'send') {
      const captchaToken = typeof json.captchaToken === 'string' ? json.captchaToken : undefined;
      if (authSettings().siteKey && !captchaToken) throw new RequestError('Complete the security check and try again.');
      const { error } = await client.auth.signInWithOtp({ phone, options: { channel: 'sms', captchaToken } });
      if (error?.code === 'captcha_failed') throw new RequestError('The security check expired. Please try again.');
      if (error?.status === 429) throw new RequestError('Too many requests. Wait before requesting another code.', 429);
      if (error) throw new RequestError('We could not send a code. Check your number and try again shortly.', 503);
      return Response.json({ sent: true }, { headers: privateHeaders });
    }

    if (typeof json.code !== 'string' || !/^\d{6}$/.test(json.code)) throw new RequestError('Enter the six-digit code.');
    const { data, error } = await client.auth.verifyOtp({ phone, token: json.code, type: 'sms' });
    if (error?.status === 429) throw new RequestError('Too many attempts. Wait before trying again.', 429);
    if (error?.name === 'AuthRetryableFetchError' || error?.status >= 500) {
      throw new RequestError('We could not check the code. Please try again shortly.', 503);
    }
    if (error || !data?.session || confirmedCustomer(data.user)?.phone !== phone) {
      if (data?.session) await client.auth.signOut({ scope: 'local' });
      throw new RequestError('That code is incorrect or expired. Try again or request a new code.');
    }
    return Response.json({ signedIn: true }, { headers: privateHeaders });
  } catch (error) {
    return errorResponse(error);
  }
}
