// Single source of truth for business details shown on legal pages and in emails.
// TODO(go-live): replace every value containing "[" with the client's real details.
export const BUSINESS = {
  brand: 'VORTX',
  legalName: '[REGISTERED BUSINESS NAME]',
  address: 'Tharwani Solitaire, Wing (H), 3rd Floor, Room No. 301, Mahralgaon, Kalyan, Maharashtra 421103, India',
  gstin: '27CTSPC7003E1ZT',
  supportEmail: 'vortxsports.info@gmail.com',
  supportPhone: '+91 74989 11906 / +91 84211 12922',
  supportHours: 'Mon–Sat, 09:00–18:00 IST',
  grievanceOfficer: '[GRIEVANCE OFFICER NAME]',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://vortx.fit',
  returnWindowDays: 7, // TODO(go-live): confirm with client
  dispatchDays: '1–3 business days',
  deliveryDays: '3–7 business days',
  shippingFee: 250,
  freeShippingAbove: 3000,
} as const;
