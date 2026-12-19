import { NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/server/auth';
import { rateLimit } from '@/lib/server/rate-limit';
import { getServiceClient } from '@/lib/server/clients';
import { sendWelcome } from '@/lib/server/mailer';

// Sends the welcome email to the caller's own address only.
export async function POST(req: Request) {
  const user = await getAuthedUser(req);
  if (!user?.email) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (!rateLimit(`welcome:${user.id}`, 2, 3_600_000)) return NextResponse.json({ ok: true });
  try {
    const { data } = await getServiceClient().from('profiles').select('full_name').eq('id', user.id).maybeSingle();
    await sendWelcome(user.email, data?.full_name || '');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[notify/welcome]', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
