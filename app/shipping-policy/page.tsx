import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { BUSINESS as B } from '@/lib/business';

export const metadata: Metadata = { title: 'Shipping Policy | VORTX' };

export default function ShippingPolicyPage() {
  return (
    <LegalPage title="Shipping Policy" updated="[DATE]">
      <section>
        <h2>Delivery areas</h2>
        <p>We currently ship within India. [Confirm serviceable pincodes / any exclusions.]</p>
      </section>
      <section>
        <h2>Charges</h2>
        <p>Shipping is ₹{B.shippingFee} per order, and free on orders above ₹{B.freeShippingAbove.toLocaleString('en-IN')} (after discounts).</p>
      </section>
      <section>
        <h2>Timelines</h2>
        <ul>
          <li>Orders are dispatched within {B.dispatchDays}.</li>
          <li>Delivery typically takes {B.deliveryDays} after dispatch, depending on your location.</li>
          <li>Pre-order items ship on the date shown on the product page.</li>
        </ul>
      </section>
      <section>
        <h2>Tracking</h2>
        <p>Once your order ships, we email you the courier name and tracking number.</p>
      </section>
      <section>
        <h2>Delivery problems</h2>
        <p>If your order is delayed, damaged or missing, contact <a href={`mailto:${B.supportEmail}`}>{B.supportEmail}</a> or {B.supportPhone} with your order number.</p>
      </section>
    </LegalPage>
  );
}
