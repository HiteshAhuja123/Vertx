import { NextResponse } from 'next/server';
import { getBearerToken, getRazorpay, getServiceClient, getUserClient } from '@/lib/server/clients';
import { rateLimit } from '@/lib/server/rate-limit';

const ONLINE_METHODS = ['razorpay', 'card', 'upi', 'netbanking'];

/**
 * Creates the order in the database FIRST (price, stock and coupon are computed
 * server-side by place_order), then creates a Razorpay order for exactly the stored
 * total and links the two. The client never supplies an amount.
 */
export async function POST(req: Request) {
  const token = getBearerToken(req);
  if (!token) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  let service;
  let rzp;
  try {
    service = getServiceClient();
    rzp = getRazorpay();
  } catch (err) {
    console.error('[create-order] server misconfigured:', err);
    return NextResponse.json({ error: 'Payment gateway is not configured' }, { status: 500 });
  }

  const userClient = getUserClient(token);
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) {
    return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
  }
  const userId = userData.user.id;

  if (!rateLimit(`create-order:${userId}`, 10, 60_000)) {
    return NextResponse.json({ error: 'Too many attempts. Please wait a minute.' }, { status: 429 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { addressId, couponCode, paymentMethod, items } = body ?? {};
  if (
    typeof addressId !== 'string' ||
    !ONLINE_METHODS.includes(paymentMethod) ||
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > 50 ||
    !items.every(
      (i: any) =>
        typeof i?.productVariantId === 'string' &&
        Number.isInteger(i?.quantity) &&
        i.quantity > 0 &&
        i.quantity <= 20
    )
  ) {
    return NextResponse.json({ error: 'Invalid order request' }, { status: 400 });
  }

  // 1. Create the order (stock reserved, totals computed in the database).
  const { data: order, error: orderError } = await userClient.rpc('place_order', {
    p_shipping_address_id: addressId,
    p_coupon_code: typeof couponCode === 'string' && couponCode.trim() ? couponCode : null,
    p_payment_method: paymentMethod,
    p_items: items.map((i: any) => ({ product_variant_id: i.productVariantId, quantity: i.quantity })),
  });
  if (orderError || !order) {
    return NextResponse.json({ error: orderError?.message || 'Could not place order' }, { status: 400 });
  }

  // 2. Create the Razorpay order for the stored total and link it.
  try {
    const amountPaise = Math.round(Number(order.total_amount) * 100);
    const rzpOrder = await rzp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: order.order_number,
      notes: { order_id: order.id, order_number: order.order_number },
    });

    const { error: linkError } = await service
      .from('payments')
      .update({ razorpay_order_id: rzpOrder.id })
      .eq('order_id', order.id);
    if (linkError) throw linkError;

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err: any) {
    console.error('[create-order] Razorpay/link failure:', err);
    // Release the reserved stock so a gateway failure doesn't strand inventory.
    await service.rpc('cancel_unpaid_order', { p_order_id: order.id, p_reason: 'gateway_error' });
    return NextResponse.json({ error: 'Could not start payment. Please try again.' }, { status: 502 });
  }
}
