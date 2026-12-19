import { Resend } from 'resend';
import { getServiceClient } from '@/lib/server/clients';
import { BUSINESS as B } from '@/lib/business';

const FROM = process.env.EMAIL_FROM || `${B.brand} <gear@vortx.fit>`;

export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const inr = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

function layout(title: string, body: string): string {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#111">
  <h2 style="letter-spacing:2px">${esc(B.brand)}</h2>
  <h3>${esc(title)}</h3>
  ${body}
  <hr style="border:none;border-top:1px solid #ddd;margin:24px 0"/>
  <p style="font-size:12px;color:#666">Questions? Reply to this email or write to ${esc(B.supportEmail)}.<br/>${esc(B.legalName)}</p>
</div>`;
}

/** Sends an email. In development without a key it logs instead; in production a missing key is an error. */
export async function sendMail(to: string, subject: string, html: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === 'production') throw new Error('RESEND_API_KEY is not set');
    console.log(`[mail:dev] to=${to} subject="${subject}"`);
    return;
  }
  const { error } = await new Resend(key).emails.send({ from: FROM, to, subject, html });
  if (error) throw new Error(`Resend error: ${error.message}`);
}

interface OrderForEmail {
  id: string;
  order_number: string;
  total_amount: number;
  user_id: string;
  order_items: { product_name: string; size: string; color: string; quantity: number; unit_price: number }[];
  addresses: { address_line1: string; address_line2: string | null; city: string; state: string; postal_code: string } | null;
  payments: { method: string; status: string }[];
  tracking_number: string | null;
  courier_name: string | null;
  confirmation_email_sent_at: string | null;
}

async function loadOrder(orderId: string): Promise<{ order: OrderForEmail; email: string; name: string } | null> {
  const service = getServiceClient();
  const { data } = await service
    .from('orders')
    .select(
      'id, order_number, total_amount, user_id, tracking_number, courier_name, confirmation_email_sent_at, order_items(product_name,size,color,quantity,unit_price), addresses:shipping_address_id(address_line1,address_line2,city,state,postal_code), payments(method,status)'
    )
    .eq('id', orderId)
    .maybeSingle();
  if (!data) return null;
  const order = data as unknown as OrderForEmail;
  const { data: profile } = await service
    .from('profiles')
    .select('email, full_name')
    .eq('id', order.user_id)
    .maybeSingle();
  if (!profile?.email) return null;
  return { order, email: profile.email, name: profile.full_name || 'there' };
}

function itemsTable(order: OrderForEmail): string {
  const rows = order.order_items
    .map(
      i =>
        `<tr><td style="padding:4px 0">${esc(i.product_name)} (${esc(i.size)}/${esc(i.color)}) × ${i.quantity}</td><td style="text-align:right">${inr(i.unit_price * i.quantity)}</td></tr>`
    )
    .join('');
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
  <tr><td style="padding-top:8px"><b>Total</b></td><td style="text-align:right;padding-top:8px"><b>${inr(order.total_amount)}</b></td></tr></table>`;
}

function addressBlock(order: OrderForEmail): string {
  const a = order.addresses;
  if (!a) return '';
  return `<p style="font-size:14px"><b>Delivering to:</b><br/>${esc(a.address_line1)}${a.address_line2 ? ', ' + esc(a.address_line2) : ''}<br/>${esc(a.city)}, ${esc(a.state)} ${esc(a.postal_code)}</p>`;
}

/** Sends the order confirmation at most once per order (claimed atomically in the DB). */
export async function sendOrderConfirmation(orderId: string): Promise<void> {
  const service = getServiceClient();
  const { data: claimed } = await service
    .from('orders')
    .update({ confirmation_email_sent_at: new Date().toISOString() })
    .eq('id', orderId)
    .is('confirmation_email_sent_at', null)
    .select('id');
  if (!claimed || claimed.length === 0) return; // already sent

  try {
    const loaded = await loadOrder(orderId);
    if (!loaded) throw new Error('order or customer email not found');
    const { order, email, name } = loaded;
    const isCod = order.payments?.[0]?.method === 'cod';
    await sendMail(
      email,
      `Order ${order.order_number} confirmed`,
      layout(
        `Thanks ${name}, your order is confirmed`,
        `<p>Order <b>${esc(order.order_number)}</b>${isCod ? ' — pay on delivery.' : ' — payment received.'}</p>${itemsTable(order)}${addressBlock(order)}<p style="font-size:14px">We will email you tracking details when it ships.</p>`
      )
    );
  } catch (err) {
    // Release the claim so a retry (e.g. webhook redelivery) can send it.
    await service.from('orders').update({ confirmation_email_sent_at: null }).eq('id', orderId);
    throw err;
  }
}

export async function sendOrderStatusEmail(orderId: string, status: 'shipped' | 'delivered'): Promise<void> {
  const loaded = await loadOrder(orderId);
  if (!loaded) throw new Error('order or customer email not found');
  const { order, email, name } = loaded;
  if (status === 'shipped') {
    const tracking = order.tracking_number
      ? `<p style="font-size:14px">Courier: <b>${esc(order.courier_name || '—')}</b><br/>Tracking number: <b>${esc(order.tracking_number)}</b></p>`
      : '';
    await sendMail(
      email,
      `Order ${order.order_number} has shipped`,
      layout(`Good news ${name}, your order is on its way`, `<p>Order <b>${esc(order.order_number)}</b> has been handed to the courier.</p>${tracking}${addressBlock(order)}`)
    );
  } else {
    await sendMail(
      email,
      `Order ${order.order_number} delivered`,
      layout(`Delivered`, `<p>Hi ${esc(name)}, order <b>${esc(order.order_number)}</b> has been delivered. We hope you love it. If anything is wrong, reply to this email.</p>`)
    );
  }
}

export async function sendWelcome(email: string, name: string): Promise<void> {
  await sendMail(
    email,
    `Welcome to ${B.brand}`,
    layout(`Welcome, ${name || 'athlete'}`, `<p>Your account is ready. Use code <b>WELCOME10</b> for 10% off your first order.</p><p><a href="${esc(B.siteUrl)}/shop">Start shopping</a></p>`)
  );
}
