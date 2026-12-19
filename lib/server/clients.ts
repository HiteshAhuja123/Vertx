import Razorpay from 'razorpay';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

/** Razorpay SDK instance. Throws if keys are not configured (no placeholders). */
export function getRazorpay(): Razorpay {
  return new Razorpay({
    key_id: required('NEXT_PUBLIC_RAZORPAY_KEY_ID'),
    key_secret: required('RAZORPAY_KEY_SECRET'),
  });
}

/** Service-role client. Bypasses RLS — use only in trusted server code. */
export function getServiceClient(): SupabaseClient {
  return createClient(required('NEXT_PUBLIC_SUPABASE_URL'), required('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Client acting as the logged-in user (RLS + auth.uid() apply), from a Bearer token. */
export function getUserClient(accessToken: string): SupabaseClient {
  return createClient(required('NEXT_PUBLIC_SUPABASE_URL'), required('NEXT_PUBLIC_SUPABASE_ANON_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

export function getBearerToken(req: Request): string | null {
  const header = req.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}
