import { timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const DEFAULT_DEMO_PASSWORD = process.env.SITE_DEMO_PASSWORD ?? 'My Love';

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a.trim().toLowerCase(), 'utf8');
  const bufB = Buffer.from(b.trim().toLowerCase(), 'utf8');
  if (bufA.length !== bufB.length || bufA.length === 0) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: unknown };
    const attempt = typeof body.password === 'string' ? body.password : '';

    if (!attempt.trim()) {
      return NextResponse.json({ valid: false }, { status: 200 });
    }

    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase.rpc('verify_site_password', {
        attempt,
      });

      if (!error && typeof data === 'boolean') {
        return NextResponse.json({ valid: data }, { status: 200 });
      }
    }

    // Fallback for static demo mode before Supabase is connected
    const valid = safeCompareStrings(attempt, DEFAULT_DEMO_PASSWORD);
    return NextResponse.json({ valid }, { status: 200 });
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
}
