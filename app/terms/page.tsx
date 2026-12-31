import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { BUSINESS as B } from '@/lib/business';

export const metadata: Metadata = { title: 'Terms & Conditions | VORTX' };

export default function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions" updated="[DATE]">
      <section>
        <p>
          This website is operated by {B.legalName} (GSTIN {B.gstin}), {B.address}. By using it or placing an order
          you agree to these terms.
        </p>
      </section>
      <section>
        <h2>Orders and pricing</h2>
        <ul>
          <li>All prices are in Indian Rupees (INR). [Prices are inclusive of GST.]</li>
          <li>The price at the time you place the order applies. We may cancel an order affected by a pricing or stock error and refund any payment in full.</li>
          <li>An order is confirmed once payment succeeds, or for Cash on Delivery once we accept the order.</li>
        </ul>
      </section>
      <section>
        <h2>Payments</h2>
        <p>Online payments are processed by Razorpay. If a payment fails but money is debited, it is automatically reversed by your bank or Razorpay, usually within 5–7 working days.</p>
      </section>
      <section>
        <h2>Pre-orders</h2>
        <p>Pre-order items ship on the date stated on the product page. Dates are estimates and may change; we will notify you of any delay.</p>
      </section>
      <section>
        <h2>Accounts</h2>
        <p>You are responsible for keeping your login details confidential and for activity under your account.</p>
      </section>
      <section>
        <h2>Returns, shipping and privacy</h2>
        <p>See our <a href="/refund-policy">Return &amp; Refund Policy</a>, <a href="/shipping-policy">Shipping Policy</a> and <a href="/privacy">Privacy Policy</a>.</p>
      </section>
      <section>
        <h2>Liability and governing law</h2>
        <p>To the extent permitted by law, our liability is limited to the value of the order concerned. These terms are governed by the laws of India, and courts at Kalyan, Maharashtra have jurisdiction.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p><a href={`mailto:${B.supportEmail}`}>{B.supportEmail}</a> · {B.supportPhone} · {B.supportHours}</p>
      </section>
    </LegalPage>
  );
}
