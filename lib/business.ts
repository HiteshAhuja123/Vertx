// Single source of truth for business details shown on legal pages and in emails.
// TODO(go-live): replace every value containing "[" with the client's real details.
export const BUSINESS = {
  brand: 'VORTX',
  legalName: '[REGISTERED BUSINESS NAME]',
  address: '[REGISTERED ADDRESS, CITY, STATE, PINCODE]',
  gstin: '[GSTIN]',
  supportEmail: 'support@vortx.fit',
  supportPhone: '[SUPPORT PHONE]',
  supportHours: '[e.g. Mon–Sat, 10:00–18:00 IST]',
  grievanceOfficer: '[GRIEVANCE OFFICER NAME]',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://vortx.fit',
  returnWindowDays: 7, // TODO(go-live): confirm with client
  dispatchDays: '1–3 business days',
  deliveryDays: '3–7 business days',
  shippingFee: 250,
  freeShippingAbove: 3000,
} as const;
