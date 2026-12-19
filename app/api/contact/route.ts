import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/server/rate-limit';
import { esc, sendMail } from '@/lib/server/mailer';
import { BUSINESS as B } from '@/lib/business';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Public endpoint: contact-form messages and newsletter signups, delivered by email to the support inbox. */
export async function POST(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as
    | { type?: string; name?: string; email?: string; message?: string }
    | null;
  const email = (body?.email || '').trim();
  if (!body || !EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  try {
    if (body.type === 'newsletter') {
      await sendMail(
        email,
        `You're in — welcome to ${B.brand}`,
        `<p>Thanks for joining the ${esc(B.brand)} list. Use code <b>WELCOME10</b> for 10% off your first order.</p><p><a href="${esc(B.siteUrl)}/shop">Shop now</a></p>`
      );
      await sendMail(B.supportEmail, 'New newsletter signup', `<p>${esc(email)}</p>`);
    } else if (body.type === 'contact') {
      const name = (body.name || '').trim().slice(0, 100);
      const message = (body.message || '').trim().slice(0, 3000);
      if (!name || !message) {
        return NextResponse.json({ error: 'Please fill in all fields.' }, { status: 400 });
      }
      await sendMail(
        B.supportEmail,
        `Website enquiry from ${name.replace(/[\r\n]/g, ' ')}`,
        `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;</p><p style="white-space:pre-wrap">${esc(message)}</p>`
      );
    } else {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[contact]', err);
    return NextResponse.json({ error: 'Could not send. Please try again.' }, { status: 502 });
  }
}
