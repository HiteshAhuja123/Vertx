// VORTX client-side notification helpers.
// Real emails are sent server-side (see lib/server/mailer.ts and app/api/notify/*);
// the browser only asks the server to send them. logAutomation is a dev-only activity log.

import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export interface AutomationLog {
  type: 'EMAIL' | 'WHATSAPP' | 'SYSTEM';
  message: string;
  timestamp: string;
}

type LogListener = (log: AutomationLog) => void;
const listeners = new Set<LogListener>();

export function subscribeToLogs(callback: LogListener) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function logAutomation(type: 'EMAIL' | 'WHATSAPP' | 'SYSTEM', message: string) {
  const log: AutomationLog = {
    type,
    message,
    timestamp: new Date().toLocaleTimeString()
  };
  
  if (typeof window !== 'undefined') {
    const logs = JSON.parse(sessionStorage.getItem('vortx_logs') || '[]');
    logs.push(log);
    // Keep max 50 logs
    if (logs.length > 50) logs.shift();
    sessionStorage.setItem('vortx_logs', JSON.stringify(logs));
  }
  
  listeners.forEach(cb => cb(log));
}

export function getLogs(): AutomationLog[] {
  if (typeof window === 'undefined') return [];
  return JSON.parse(sessionStorage.getItem('vortx_logs') || '[]');
}

export function clearLogs(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem('vortx_logs');
  listeners.forEach(cb => cb({ type: 'SYSTEM', message: 'Logs Cleared', timestamp: new Date().toLocaleTimeString() }));
}

// ==========================================
// SERVER-SENT NOTIFICATIONS
// ==========================================

async function notifyServer(path: string, body: Record<string, unknown>): Promise<void> {
  if (!isSupabaseConfigured) return; // mock mode: nothing to send
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return;
    const res = await fetch(`/api/notify/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.warn(`[notify/${path}] failed with ${res.status}`);
  } catch (err) {
    console.warn(`[notify/${path}] error`, err);
  }
}

/** Welcome email to the logged-in user (no-op if there is no session yet, e.g. email confirmation pending). */
export const triggerWelcomeAutomation = () => notifyServer('welcome', {});

/** Order confirmation for COD orders. Online orders are emailed by the server once payment is confirmed. */
export const triggerOrderPlacedEmail = (orderId: string) => notifyServer('order-placed', { orderId });

/** Admin-only: emails the customer when an order is shipped or delivered. */
export const triggerOrderStatusEmail = (orderId: string, status: 'shipped' | 'delivered') =>
  notifyServer('order-status', { orderId, status });
