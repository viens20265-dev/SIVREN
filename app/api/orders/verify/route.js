import { applyPayment, authorisedOrder, errorResponse, publicOrder, razorpay, readJson, RequestError, signatureMatches } from '../../../../lib/orders.mjs';
import { currentCustomer, privateHeaders } from '../../../../lib/customer-auth';
import { storefrontConfig } from '../../../../lib/config.mjs';

export async function POST(request) {
  try {
    const { siteUrl } = storefrontConfig();
    if (!siteUrl || request.headers.get('origin') !== siteUrl) throw new RequestError('Invalid origin.', 403);
    const { json } = await readJson(request);
    const customer = await currentCustomer({ writable: true });
    const key = request.headers.get('x-order-access');
    const order = await authorisedOrder(json?.id, key, customer?.id);
    const paymentId = json?.razorpay_payment_id;
    if (!/^pay_[a-z0-9]+$/i.test(paymentId || '') || json?.razorpay_order_id !== order.gateway_order ||
      !signatureMatches(`${order.gateway_order}|${paymentId}`, json?.razorpay_signature, process.env.RAZORPAY_KEY_SECRET)) {
      throw new RequestError('Payment verification failed.');
    }
    await applyPayment(order, await razorpay(`/payments/${paymentId}`));
    return Response.json(publicOrder(await authorisedOrder(json.id, key, customer?.id)), { headers: privateHeaders });
  } catch (error) { return errorResponse(error); }
}
