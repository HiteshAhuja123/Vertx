import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getServiceClient } from '@/lib/server/clients';
import { sendOrderConfirmation } from '@/lib/server/mailer';

/**
 * Razorpay webhook. Configure in Dashboard → Settings → Webhooks:
 *   URL:    https://<domain>/api/razorpay/webhook
 *   Events: payment.captured, order.paid (payment.failed is acknowledged only —
 *           the customer may retry on the same order; unpaid orders are expired by cron)
 *   Secret: same value as RAZORPAY_WEBHOOK_SECRET
 * This is the safety net for customers who pay and then close the tab.
 */
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error('[webhook] RAZORPAY_WEBHOOK_SECRET missing');
    return NextResponse.json({ error: 'Not configured' }, { status: 500 });
  }

  // Signature is over the RAW body — do not parse before verifying.
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') || '';
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  try {
    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const payment = event.payload?.payment?.entity;
      if (payment?.id && payment?.order_id && payment.status === 'captured') {
        const { data: result, error } = await getServiceClient().rpc('mark_order_paid', {
          p_razorpay_order_id: payment.order_id,
          p_razorpay_payment_id: payment.id,
          p_amount_paise: Number(payment.amount),
        });
        if (error) throw error;
        if (['paid', 'already_paid'].includes(result)) {
          const { data: pay } = await getServiceClient()
            .from('payments').select('order_id').eq('razorpay_order_id', payment.order_id).maybeSingle();
          if (pay) await sendOrderConfirmation(pay.order_id).catch(e => console.error('[webhook] email failed:', e));
        } else {
          // e.g. captured for a cancelled order or amount mismatch -> needs a human/refund.
          console.error('[webhook] payment needs manual review:', result, payment.order_id, payment.id);
        }
      }
    } else if (event.event === 'payment.failed') {
      console.warn('[webhook] payment failed:', event.payload?.payment?.entity?.order_id);
    }
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('[webhook] processing error:', err);
    // Non-2xx makes Razorpay retry the delivery.
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
  }
}
