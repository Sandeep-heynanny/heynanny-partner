import { API_URL } from '@/lib/config';
import type { LangCode, Me, MonthAttendance, Today } from '@/lib/types';

/** An error from the website, with its code (the app shows its own wording for known codes). */
export class ApiError extends Error {
  constructor(
    message: string,
    public code: string | null,
    public status: number,
  ) {
    super(message);
  }
}

async function call<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown, token?: string): Promise<T> {
  let res: Response;
  // Give up after 20 s so the screen never spins forever (e.g. the server can't be reached).
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20_000);
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch {
    if (__DEV__) console.warn(`[api] ${method} ${API_URL}${path} failed: server not reachable`);
    throw new ApiError('No internet connection. Please try again.', 'offline', 0);
  } finally {
    clearTimeout(timer);
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string; code?: string };
  if (!res.ok) throw new ApiError(data.error ?? 'Something went wrong. Please try again.', data.code ?? null, res.status);
  return data;
}

export const requestOtp = (phone10: string, resend = false) =>
  call<{ ok: true; codeLength?: number }>('POST', '/api/partner/otp/send', { phone: phone10, resend });

export const confirmOtp = (phone10: string, otp: string) => call<{ token: string }>('POST', '/api/partner/otp/verify', { phone: phone10, otp });

export const fetchMe = (token: string) => call<Me>('GET', '/api/partner/me', undefined, token);

export const saveLanguage = (token: string, language: LangCode) => call<{ ok: true }>('PATCH', '/api/partner/me', { language }, token);

export type DayAction =
  | { action: 'start'; lat: number; lng: number }
  | { action: 'location'; lat: number; lng: number }
  | { action: 'checkIn' | 'checkOut'; lat: number; lng: number; accuracy: number | null; photo: string };

/** Start journey, live location, check in / out (servicing/{case}/days/{date}). */
export const dayAction = (token: string, body: DayAction) => call<{ today: Today | null }>('POST', '/api/partner/day', body, token);

/** Her days for a month at her current family. */
export const fetchAttendance = (token: string, month?: string) =>
  call<MonthAttendance>('GET', `/api/partner/attendance${month ? `?month=${month}` : ''}`, undefined, token);
