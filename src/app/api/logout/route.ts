import { NextResponse } from 'next/server';
import {
  getOwnerSessionCookieName,
  getSessionCookieName,
  getSessionCookieOptions,
} from '@/lib/auth/session';
import { PRIMARY_SITE_ID, resolveSiteId } from '@/lib/config/sites';

export async function POST(request: Request) {
  let siteId = PRIMARY_SITE_ID;
  try {
    const body = (await request.json()) as { siteId?: unknown };
    siteId = resolveSiteId(typeof body.siteId === 'string' ? body.siteId : undefined) ?? PRIMARY_SITE_ID;
  } catch {
    // Allow empty body POST /api/logout defaulting to PRIMARY_SITE_ID
  }

  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(getSessionCookieName(siteId), '', getSessionCookieOptions(0));
  response.cookies.set(getOwnerSessionCookieName(siteId), '', getSessionCookieOptions(0));
  return response;
}
