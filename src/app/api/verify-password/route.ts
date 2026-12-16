import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import {
  createOwnerSessionToken,
  createSessionToken,
  getOwnerSessionCookieName,
  getSessionCookieName,
  getSessionCookieOptions,
} from '@/lib/auth/session';
import { getInitialOwnerPasswordForSite, resolveSiteId } from '@/lib/config/sites';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const DEFAULT_DEMO_PASSWORD = process.env.SITE_DEMO_PASSWORD ?? 'My Love';
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_ATTEMPTS = 8;
const MAX_PASSWORD_LENGTH = 128;

const attemptsByIp = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function isRateLimited(ip: string, nowMs: number = Date.now()): boolean {
  const windowStart = nowMs - RATE_LIMIT_WINDOW_MS;
  const recent = (attemptsByIp.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    attemptsByIp.set(ip, recent);
    return true;
  }

  recent.push(nowMs);
  attemptsByIp.set(ip, recent);
  return false;
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a.trim().toLowerCase(), 'utf8');
  const bufB = Buffer.from(b.trim().toLowerCase(), 'utf8');
  if (bufA.length !== bufB.length || bufA.length === 0) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

function safeCompareExact(a: string, b: string): boolean {
  const bufA = Buffer.from(a.trim(), 'utf8');
  const bufB = Buffer.from(b.trim(), 'utf8');
  if (bufA.length !== bufB.length || bufA.length === 0) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

function buildAuthenticatedResponse(siteId: string, isOwner: boolean) {
  const token = createSessionToken(siteId);
  const response = NextResponse.json({ valid: true, isOwner }, { status: 200 });
  response.cookies.set(getSessionCookieName(siteId), token, getSessionCookieOptions());

  if (isOwner) {
    response.cookies.set(
      getOwnerSessionCookieName(siteId),
      createOwnerSessionToken(siteId),
      getSessionCookieOptions(),
    );
  } else {
    response.cookies.set(getOwnerSessionCookieName(siteId), '', getSessionCookieOptions(0));
  }

  return response;
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        valid: false,
        error: 'محاولات كثيرة متتالية، انتظري دقيقة وجربي مرة تانية ♥',
      },
      {
        status: 429,
        headers: { 'Retry-After': '60' },
      },
    );
  }

  try {
    const body = (await request.json()) as {
      password?: unknown;
      authKey?: unknown;
      siteId?: unknown;
    };
    const siteId = resolveSiteId(typeof body.siteId === 'string' ? body.siteId : undefined);
    if (!siteId) {
      return NextResponse.json({ valid: false }, { status: 400 });
    }

    const passwordAttempt = typeof body.password === 'string' ? body.password : '';
    const authKeyAttempt = typeof body.authKey === 'string' ? body.authKey : '';
    const attempt = authKeyAttempt.trim() || passwordAttempt;

    if (!attempt.trim() || attempt.length > MAX_PASSWORD_LENGTH) {
      return NextResponse.json({ valid: false }, { status: 200 });
    }

    const initialOwnerKey = getInitialOwnerPasswordForSite(siteId);

    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: gateStatus } = await supabase
        .from('public_site_settings')
        .select('e2ee_enabled, owner_password_configured')
        .eq('template_id', siteId)
        .limit(1)
        .maybeSingle();

      const ownerConfigured = Boolean(
        (gateStatus as { owner_password_configured?: boolean } | null)?.owner_password_configured,
      );

      if (ownerConfigured) {
        const { data: ownerValid, error: ownerErr } = await supabase.rpc(
          'verify_owner_password',
          { attempt, target_site_id: siteId },
        );
        if (!ownerErr && ownerValid === true) {
          return buildAuthenticatedResponse(siteId, true);
        }
      } else if (initialOwnerKey && safeCompareExact(attempt, initialOwnerKey)) {
        return buildAuthenticatedResponse(siteId, true);
      }

      const { data, error } = await supabase.rpc('verify_site_password', {
        attempt,
        target_site_id: siteId,
      });

      if (error || typeof data !== 'boolean') {
        return NextResponse.json({ valid: false }, { status: 503 });
      }

      if (!data) {
        return NextResponse.json({ valid: false }, { status: 200 });
      }

      return buildAuthenticatedResponse(siteId, false);
    }

    // Static demo mode before Supabase is connected
    if (initialOwnerKey && safeCompareExact(attempt, initialOwnerKey)) {
      return buildAuthenticatedResponse(siteId, true);
    }

    const valid = safeCompareStrings(attempt, DEFAULT_DEMO_PASSWORD);
    if (!valid) {
      return NextResponse.json({ valid: false }, { status: 200 });
    }

    return buildAuthenticatedResponse(siteId, false);
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
}
