import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getBearerToken, getRazorpay, getServiceClient, getUserClient } from '@/lib/server/clients';
import { rateLimit } from '@/lib/server/rate-limit';
import { sendOrderConfirmation } from '@/lib/server/mailer';

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/**
 * Verifies the checkout signature, then confirms the payment with Razorpay
 * (amount + status) before marking the order paid. The webhook does the same
 * independently, so whichever arrives first wins and the other is a no-op.
 */
export async function POST(req: Request) {
  const token = getBearerToken(req);
  if (!token) return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    console.error('[verify-payment] RAZORPAY_KEY_SECRET missing');
    return NextResponse.json({ success: false, error: 'Payment gateway is not configured' }, { status: 500 });
  }

  const { data: userData, error: userError } = await getUserClient(token).auth.getUser(token);
  if (userError || !userData.user) {
    return NextResponse.json({ success: false, error: 'Invalid or expired session' }, { status: 401 });
  }
  const userId = userData.user.id;

  if (!rateLimit(`verify-payment:${userId}`, 20, 60_000)) {
    return NextResponse.json({ success: false, error: 'Too many attempts' }, { status: 429 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {};
  if (
    typeof razorpay_order_id !== 'string' ||
    typeof razorpay_payment_id !== 'string' ||
    typeof razorpay_signature !== 'string'
  ) {
    return NextResponse.json({ success: false, error: 'Missing payment verification parameters' }, { status: 400 });
  }

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  if (!safeEqual(expected, razorpay_signature)) {
    return NextResponse.json({ success: false, error: 'Invalid payment signature' }, { status: 400 });
  }

  try {
    const service = getServiceClient();

    // The Razorpay order must belong to the calling user.
    const { data: payment } = await service
      .from('payments')
      .select('order_id, orders!inner(user_id, order_number)')
      .eq('razorpay_order_id', razorpay_order_id)
      .maybeSingle();
    const orderRel: any = Array.isArray((payment as any)?.orders) ? (payment as any).orders[0] : (payment as any)?.orders;
    if (!payment || orderRel?.user_id !== userId) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    // Ask Razorpay what really happened instead of trusting the browser.
    const rzpPayment: any = await getRazorpay().payments.fetch(razorpay_payment_id);
    if (rzpPayment.order_id !== razorpay_order_id || !['captured', 'authorized'].includes(rzpPayment.status)) {
      return NextResponse.json({ success: false, error: 'Payment not completed' }, { status: 400 });
    }

    const { data: result, error } = await service.rpc('mark_order_paid', {
      p_razorpay_order_id: razorpay_order_id,
      p_razorpay_payment_id: razorpay_payment_id,
      p_amount_paise: Number(rzpPayment.amount),
    });
    if (error) throw error;

    if (result === 'paid' || result === 'already_paid') {
      // Deduped inside; a mail failure must never fail a successful payment.
      await sendOrderConfirmation(payment.order_id).catch(e => console.error('[verify-payment] email failed:', e));
      return NextResponse.json({ success: true, orderId: payment.order_id, orderNumber: orderRel.order_number });
    }
    console.error('[verify-payment] unexpected result', result, razorpay_order_id, razorpay_payment_id);
    return NextResponse.json(
      { success: false, error: 'Payment received but order needs review. Please contact support.' },
      { status: 409 }
    );
  } catch (err) {
    console.error('[verify-payment] error:', err);
    return NextResponse.json({ success: false, error: 'Payment verification failed' }, { status: 500 });
  }
}
