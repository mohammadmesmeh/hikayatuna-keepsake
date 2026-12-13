import { NextResponse } from 'next/server';
import { hasValidOwnerSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  if (!(await hasValidOwnerSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      {
        error: 'مفتاح SUPABASE_SERVICE_ROLE_KEY غير مضاف في .env.local بعد.',
      },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as { bucket?: unknown; path?: unknown };
    const bucket = body.bucket;
    const path = typeof body.path === 'string' ? body.path.trim() : '';

    if (bucket !== 'memories' && bucket !== 'audio') {
      return NextResponse.json({ error: 'Invalid bucket' }, { status: 400 });
    }

    if (!path || path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const { error } = await admin.storage.from(bucket).remove([path]);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'تعذر حذف الملف.' }, { status: 500 });
  }
}
