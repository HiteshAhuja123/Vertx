import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { BUSINESS as B } from '@/lib/business';

export const metadata: Metadata = { title: 'Return & Refund Policy | VORTX' };

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Return & Refund Policy" updated="[DATE]">
      <section>
        <h2>Returns</h2>
        <ul>
          <li>You can request a return within {B.returnWindowDays} days of delivery.</li>
          <li>Items must be unused, unwashed, with tags and original packaging.</li>
          <li>[Return shipping is paid by: customer / VORTX — confirm.]</li>
          <li>Items that arrive damaged or incorrect are replaced or refunded at no cost to you. Please share photos within 48 hours of delivery.</li>
        </ul>
      </section>
      <section>
        <h2>How to request a return</h2>
        <p>Email <a href={`mailto:${B.supportEmail}`}>{B.supportEmail}</a> with your order number and the reason. We will confirm and arrange pickup or share return instructions.</p>
      </section>
      <section>
        <h2>Cancellations</h2>
        <p>You can cancel an order before it is shipped by contacting us. Once shipped, the return process applies.</p>
      </section>
      <section>
        <h2>Refunds</h2>
        <ul>
          <li>Approved refunds for online payments go back to the original payment method within 5–7 working days of us receiving and inspecting the item.</li>
          <li>For Cash on Delivery orders, refunds are made by bank transfer or UPI; we will ask for your details.</li>
          <li>Shipping fees are non-refundable unless the return is due to our error.</li>
        </ul>
      </section>
      <section>
        <h2>Non-returnable items</h2>
        <p>[List any: e.g. innerwear, clearance items, customised products.]</p>
      </section>
    </LegalPage>
  );
}
