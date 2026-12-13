import { NextResponse } from 'next/server';
import {
  getSessionCookieOptions,
  OWNER_SESSION_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from '@/lib/auth/session';

export async function POST() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(SESSION_COOKIE_NAME, '', getSessionCookieOptions(0));
  response.cookies.set(OWNER_SESSION_COOKIE_NAME, '', getSessionCookieOptions(0));
  return response;
}
