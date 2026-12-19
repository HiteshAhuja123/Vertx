import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { BUSINESS as B } from '@/lib/business';

export const metadata: Metadata = { title: 'Privacy Policy | VORTX' };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="[DATE]">
      <section>
        <p>
          {B.brand} (operated by {B.legalName}, {B.address}) respects your privacy. This policy explains what we
          collect, why, and your choices.
        </p>
      </section>
      <section>
        <h2>Information we collect</h2>
        <ul>
          <li>Account details: name, email address, phone number.</li>
          <li>Delivery details: shipping and billing addresses.</li>
          <li>Order details: items purchased, amounts, order status.</li>
          <li>Payment status and transaction IDs. Card, UPI and bank details are entered on Razorpay&apos;s secure page and are never stored by us.</li>
          <li>Basic technical data such as device and browser type to keep the site working.</li>
        </ul>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To process and deliver your orders and send order updates.</li>
          <li>To provide customer support and handle returns or refunds.</li>
          <li>To send marketing emails only if you opt in. You can unsubscribe at any time.</li>
          <li>To prevent fraud and meet legal obligations.</li>
        </ul>
      </section>
      <section>
        <h2>Who we share it with</h2>
        <p>We share data only with service providers needed to run the store: Razorpay (payments), Supabase (database and authentication), Resend (email) and our courier partners (delivery). We do not sell your personal data.</p>
      </section>
      <section>
        <h2>Retention and security</h2>
        <p>We keep order records as long as required for accounting and legal purposes. Data is stored with access controls and encrypted in transit. No system is perfectly secure, but we take reasonable steps to protect your information.</p>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>You may request access to, correction of, or deletion of your personal data by contacting us at <a href={`mailto:${B.supportEmail}`}>{B.supportEmail}</a>.</p>
      </section>
      <section>
        <h2>Grievance officer</h2>
        <p>{B.grievanceOfficer}, {B.legalName}. Email: <a href={`mailto:${B.supportEmail}`}>{B.supportEmail}</a>. Phone: {B.supportPhone}.</p>
      </section>
    </LegalPage>
  );
}
