import { storefrontConfig } from '../../../lib/config.mjs';
import { currentCustomer, privateHeaders } from '../../../lib/customer-auth';
import { authorisedOrder, createOrder, errorResponse, publicOrder, readJson, RequestError, validateCheckout } from '../../../lib/orders.mjs';

export async function POST(request) {
  try {
    const config = storefrontConfig();
    if (!config.open) throw new RequestError('Preorders are currently closed.', 503);
    if (request.headers.get('origin') !== config.siteUrl) throw new RequestError('Invalid origin.', 403);
    const customer = await currentCustomer({ writable: true });
    if (!customer) throw new RequestError('Sign in to continue to payment.', 401);
    const { json } = await readJson(request);
    const order = validateCheckout({ ...json, phone: customer.phone }, config);
    const gatewayOrder = await createOrder({ ...order, customerId: customer.id });
    return Response.json({
      id: order.id, gatewayOrder, amount: order.subtotal + order.shipping,
      keyId: process.env.RAZORPAY_KEY_ID, currency: 'INR'
    }, { headers: privateHeaders });
  } catch (error) { return errorResponse(error); }
}

export async function GET(request) {
  try {
    const id = new URL(request.url).searchParams.get('id');
    const customer = await currentCustomer({ writable: true });
    const order = await authorisedOrder(id, request.headers.get('x-order-access'), customer?.id);
    return Response.json(publicOrder(order), { headers: privateHeaders });
  } catch (error) { return errorResponse(error); }
}
