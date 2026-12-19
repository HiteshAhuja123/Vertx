import { NextResponse } from 'next/server';
import { getAuthedUser, isAdminUser } from '@/lib/server/auth';
import { sendOrderStatusEmail } from '@/lib/server/mailer';

// Admin-only: emails the customer when an order ships or is delivered.
export async function POST(req: Request) {
  const user = await getAuthedUser(req);
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (!(await isAdminUser(user.id))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { orderId, status } = (await req.json().catch(() => ({}))) as { orderId?: string; status?: string };
  if (!orderId || (status !== 'shipped' && status !== 'delivered')) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  try {
    await sendOrderStatusEmail(orderId, status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[notify/order-status]', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
