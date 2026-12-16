import { NextResponse } from 'next/server';
import { hasValidOwnerSession } from '@/lib/auth/session';
import { PRIMARY_SITE_ID, resolveSiteId } from '@/lib/config/sites';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

interface SecurityPayload {
  siteId?: unknown;
  kdfSalt?: unknown;
  wrappedDekOwner?: unknown;
  wrappedDekVisitor?: unknown;
  ownerAuthKey?: unknown;
  visitorAuthKey?: unknown;
  encryptedPayload?: unknown;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SecurityPayload;
    const siteId = resolveSiteId(typeof body.siteId === 'string' ? body.siteId : undefined);
    if (!siteId) {
      return NextResponse.json({ error: 'Invalid siteId' }, { status: 400 });
    }

    if (!(await hasValidOwnerSession(siteId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: 'مفتاح SUPABASE_SERVICE_ROLE_KEY غير مضاف في .env.local.' },
        { status: 503 },
      );
    }

    const kdfSalt = typeof body.kdfSalt === 'string' ? body.kdfSalt.trim() : '';
    const wrappedDekOwner =
      typeof body.wrappedDekOwner === 'string' ? body.wrappedDekOwner.trim() : '';
    const wrappedDekVisitor =
      typeof body.wrappedDekVisitor === 'string' ? body.wrappedDekVisitor.trim() : '';
    const ownerAuthKey = typeof body.ownerAuthKey === 'string' ? body.ownerAuthKey.trim() : '';
    const visitorAuthKey =
      typeof body.visitorAuthKey === 'string' ? body.visitorAuthKey.trim() : '';
    const encryptedPayload =
      typeof body.encryptedPayload === 'string' ? body.encryptedPayload.trim() : '';

    if (!kdfSalt || !wrappedDekOwner || !wrappedDekVisitor) {
      return NextResponse.json({ error: 'بيانات مفاتيح التشفير غير مكتملة.' }, { status: 400 });
    }

    const updateFields: {
      e2ee_enabled: boolean;
      kdf_salt: string;
      wrapped_dek_owner: string;
      wrapped_dek_visitor: string;
      encrypted_payload?: string;
    } = {
      e2ee_enabled: true,
      kdf_salt: kdfSalt,
      wrapped_dek_owner: wrappedDekOwner,
      wrapped_dek_visitor: wrappedDekVisitor,
    };

    if (encryptedPayload) {
      updateFields.encrypted_payload = encryptedPayload;
    }

    const { error: updateErr } = await admin
      .from('site_settings')
      .update(updateFields)
      .eq('template_id', siteId);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    if (ownerAuthKey) {
      const { error: ownerErr } = await admin.rpc('set_owner_password', {
        new_password: ownerAuthKey,
        target_site_id: siteId,
      });
      if (ownerErr) {
        return NextResponse.json({ error: ownerErr.message }, { status: 500 });
      }
    }

    if (visitorAuthKey) {
      const { error: visitorErr } = await admin.rpc('set_site_password', {
        new_password: visitorAuthKey,
        target_site_id: siteId,
      });
      if (visitorErr) {
        return NextResponse.json({ error: visitorErr.message }, { status: 500 });
      }
    }

    if (encryptedPayload && siteId === PRIMARY_SITE_ID) {
      await Promise.all([
        admin.from('website_sections').update({ content: {} }).not('id', 'is', null),
        admin.from('memories').delete().not('id', 'is', null),
        admin.from('audio_messages').delete().not('id', 'is', null),
      ]);
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'تعذر تحديث إعدادات الأمان والتشفير.' }, { status: 500 });
  }
}
