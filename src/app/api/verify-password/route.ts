import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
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
    const body = (await request.json()) as { password?: unknown };
    const attempt = typeof body.password === 'string' ? body.password : '';

    if (!attempt.trim() || attempt.length > MAX_PASSWORD_LENGTH) {
      return NextResponse.json({ valid: false }, { status: 200 });
    }

    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase.rpc('verify_site_password', {
        attempt,
      });

      if (error || typeof data !== 'boolean') {
        // Fail closed when Supabase is configured; never fall back to demo password.
        return NextResponse.json({ valid: false }, { status: 503 });
      }

      return NextResponse.json({ valid: data }, { status: 200 });
    }

    // Fallback for static demo mode before Supabase is connected
    const valid = safeCompareStrings(attempt, DEFAULT_DEMO_PASSWORD);
    return NextResponse.json({ valid }, { status: 200 });
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
}
