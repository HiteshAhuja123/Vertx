import { NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/server/clients';

/**
 * Cancels online-payment orders that stayed unpaid for 30+ minutes and returns
 * their stock. Schedule every ~10 minutes (e.g. Vercel Cron, which sends
 * `Authorization: Bearer $CRON_SECRET`).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { data, error } = await getServiceClient().rpc('expire_stale_orders', { p_minutes: 30 });
  if (error) {
    console.error('[cron] expire_stale_orders failed:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
  return NextResponse.json({ expired: data });
}
