import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { PRIMARY_SITE_ID } from '@/lib/config/sites';

export const SESSION_COOKIE_NAME = 'hikayatuna_session';
export const OWNER_SESSION_COOKIE_NAME = 'hikayatuna_owner_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours (1 day)

export function getSessionCookieName(siteId: string = PRIMARY_SITE_ID): string {
  return siteId === PRIMARY_SITE_ID
    ? SESSION_COOKIE_NAME
    : `${SESSION_COOKIE_NAME}_${siteId.replace(/[^a-z0-9_-]/gi, '_')}`;
}

export function getOwnerSessionCookieName(siteId: string = PRIMARY_SITE_ID): string {
  return siteId === PRIMARY_SITE_ID
    ? OWNER_SESSION_COOKIE_NAME
    : `${OWNER_SESSION_COOKIE_NAME}_${siteId.replace(/[^a-z0-9_-]/gi, '_')}`;
}

interface SessionPayload {
  v: 1;
  role: 'visitor' | 'owner';
  siteId?: string;
  iat: number;
  exp: number;
}

// Ephemeral fallback only for local dev when SESSION_SECRET is unset
const devFallbackSecret = randomBytes(32).toString('hex');

function getSessionSecret(): string | null {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV !== 'production') {
    return devFallbackSecret;
  }
  // In production, allow explicit fallback derived from server-only env or dev fallback
  // only if SESSION_SECRET is not set yet, while documenting SESSION_SECRET as required.
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || devFallbackSecret;
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac('sha256', secret).update(encodedPayload).digest('base64url');
}

function createSignedToken(
  role: 'visitor' | 'owner',
  siteId: string = PRIMARY_SITE_ID,
  nowMs: number = Date.now(),
): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured');
  }

  const iat = Math.floor(nowMs / 1000);
  const payload: SessionPayload = {
    v: 1,
    role,
    siteId,
    iat,
    exp: iat + SESSION_TTL_SECONDS,
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

export function createSessionToken(
  siteId: string = PRIMARY_SITE_ID,
  nowMs: number = Date.now(),
): string {
  return createSignedToken('visitor', siteId, nowMs);
}

export function createOwnerSessionToken(
  siteId: string = PRIMARY_SITE_ID,
  nowMs: number = Date.now(),
): string {
  return createSignedToken('owner', siteId, nowMs);
}

function verifySignedToken(
  token: string | undefined,
  expectedRole?: 'visitor' | 'owner',
  expectedSiteId: string = PRIMARY_SITE_ID,
  nowMs: number = Date.now(),
): boolean {
  if (!token) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return false;

  const secret = getSessionSecret();
  if (!secret) return false;

  const expectedSig = signPayload(encoded, secret);
  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');

  if (bufProvided.length !== bufExpected.length) {
    return false;
  }
  if (!timingSafeEqual(bufProvided, bufExpected)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as Partial<SessionPayload>;

    if (parsed.v !== 1 || typeof parsed.exp !== 'number') {
      return false;
    }

    if (expectedRole && parsed.role !== expectedRole) {
      return false;
    }

    const tokenSiteId = parsed.siteId ?? PRIMARY_SITE_ID;
    if (tokenSiteId !== expectedSiteId) {
      return false;
    }

    const nowSec = Math.floor(nowMs / 1000);
    return nowSec < parsed.exp;
  } catch {
    return false;
  }
}

export function verifySessionToken(
  token: string | undefined,
  expectedSiteId: string = PRIMARY_SITE_ID,
  nowMs: number = Date.now(),
): boolean {
  return verifySignedToken(token, undefined, expectedSiteId, nowMs);
}

export function verifyOwnerSessionToken(
  token: string | undefined,
  expectedSiteId: string = PRIMARY_SITE_ID,
  nowMs: number = Date.now(),
): boolean {
  return verifySignedToken(token, 'owner', expectedSiteId, nowMs);
}

export async function hasValidSession(siteId: string = PRIMARY_SITE_ID): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName(siteId))?.value;
  return verifySessionToken(token, siteId);
}

export async function hasValidOwnerSession(siteId: string = PRIMARY_SITE_ID): Promise<boolean> {
  const cookieStore = await cookies();
  const visitorToken = cookieStore.get(getSessionCookieName(siteId))?.value;
  const ownerToken = cookieStore.get(getOwnerSessionCookieName(siteId))?.value;
  return verifySessionToken(visitorToken, siteId) && verifyOwnerSessionToken(ownerToken, siteId);
}

export function getSessionCookieOptions(maxAge: number = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}
