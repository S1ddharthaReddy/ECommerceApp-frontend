import type { Session } from '../types/auth';

const KEY = 'ecommerce.session';
export const SESSION_EXPIRED = 'ecommerce:session-expired';

export function readSession(): Session | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null;
    return value?.accessToken && Array.isArray(value.roles) ? value : null;
  } catch {
    return null;
  }
}

export function writeSession(session: Session | null) {
  if (session) localStorage.setItem(KEY, JSON.stringify(session));
  else localStorage.removeItem(KEY);
}
