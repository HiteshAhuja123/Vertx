-- Dedupes order-confirmation emails (set atomically when the email is claimed).
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS confirmation_email_sent_at timestamptz;
