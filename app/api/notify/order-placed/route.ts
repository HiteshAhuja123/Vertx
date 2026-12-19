import { NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/server/auth';
import { getServiceClient } from '@/lib/server/clients';
import { rateLimit } from '@/lib/server/rate-limit';
import { sendOrderConfirmation } from '@/lib/server/mailer';

// Confirmation email for COD orders only. Online orders are emailed after payment is confirmed.
export async function POST(req: Request) {
  const user = await getAuthedUser(req);
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (!rateLimit(`order-placed:${user.id}`, 10, 60_000)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  const { orderId } = (await req.json().catch(() => ({}))) as { orderId?: string };
  if (!orderId) return NextResponse.json({ error: 'orderId required' }, { status: 400 });

  try {
    const { data } = await getServiceClient()
      .from('orders')
      .select('id, user_id, payments(method)')
      .eq('id', orderId)
      .maybeSingle();
    const method = (data as { payments?: { method: string }[] } | null)?.payments?.[0]?.method;
    if (!data || data.user_id !== user.id || method !== 'cod') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    await sendOrderConfirmation(orderId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[notify/order-placed]', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
