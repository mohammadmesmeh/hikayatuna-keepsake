import { NextResponse } from 'next/server';
import { getWebsiteTemplateData } from '@/features/template/services/templateService';
import {
  DEFAULT_SECTION_ORDER,
  type SectionKey,
  type WebsiteMedia,
  type WebsiteTemplateData,
} from '@/features/template/types/template.types';
import { hasValidOwnerSession } from '@/lib/auth/session';
import { PRIMARY_SITE_ID, resolveSiteId } from '@/lib/config/sites';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type { Json } from '@/lib/supabase/types';

function serializeMedia(media: WebsiteMedia): WebsiteMedia {
  if (media.storagePath) {
    return {
      ...media,
      src: media.storagePath,
    };
  }
  if (media.src.includes('/storage/v1/object/sign/')) {
    return {
      ...media,
      src: '',
    };
  }
  return media;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function PUT(request: Request) {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      {
        error:
          'مفتاح SUPABASE_SERVICE_ROLE_KEY غير مضاف في .env.local بعد. أضفه لتفعيل حفظ التعديلات في Supabase.',
      },
      { status: 503 },
    );
  }

  try {
    const payload = (await request.json()) as {
      siteId?: unknown;
      data?: WebsiteTemplateData;
      encryptedPayload?: unknown;
      newVisitorPassword?: unknown;
    };

    const siteId = resolveSiteId(typeof payload.siteId === 'string' ? payload.siteId : undefined);
    if (!siteId) {
      return NextResponse.json({ error: 'Invalid siteId' }, { status: 400 });
    }

    if (!(await hasValidOwnerSession(siteId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const encryptedPayload =
      typeof payload.encryptedPayload === 'string' ? payload.encryptedPayload.trim() : '';

    if (encryptedPayload) {
      const { error: encErr } = await admin
        .from('site_settings')
        .update({ encrypted_payload: encryptedPayload })
        .eq('template_id', siteId);

      if (encErr) {
        return NextResponse.json({ error: encErr.message }, { status: 500 });
      }

      return NextResponse.json({ ok: true, e2eeSaved: true }, { status: 200 });
    }

    const data = payload.data;
    const newVisitorPassword =
      typeof payload.newVisitorPassword === 'string' ? payload.newVisitorPassword.trim() : '';

    if (!data || !data.sections || !data.couple) {
      return NextResponse.json({ error: 'بيانات القالب غير مكتملة.' }, { status: 400 });
    }

    if (newVisitorPassword.length > 128) {
      return NextResponse.json({ error: 'كلمة المرور طويلة جداً.' }, { status: 400 });
    }

    // 1. Upsert site_settings
    const { error: settingsError } = await admin.from('site_settings').upsert(
      {
        template_id: siteId,
        site_title: data.metadata.title,
        site_description: data.metadata.description,
        locale: 'ar',
        direction: 'rtl',
        groom_name_ar: data.couple.groomNameAr,
        groom_name_en: data.couple.groomNameEn,
        bride_name_ar: data.couple.brideNameAr,
        bride_name_en: data.couple.brideNameEn,
        story_start_date: data.couple.storyStartDate,
        love_gate_question: data.loveGate.question,
        love_gate_accept_label: data.loveGate.acceptLabel,
        love_gate_decline_label: data.loveGate.declineLabel,
        love_gate_hints: [...data.loveGate.hints],
        password_gate_eyebrow: data.passwordGate.eyebrow,
        password_gate_title: data.passwordGate.title,
        password_gate_subtitle: data.passwordGate.subtitle,
        password_gate_placeholder: data.passwordGate.placeholder,
        password_gate_submit_label: data.passwordGate.submitLabel,
        password_gate_error_message: data.passwordGate.errorMessage,
        romantic_intro_eyebrow: data.romanticIntro.eyebrow,
        romantic_intro_title: data.romanticIntro.title,
        romantic_intro_paragraphs: [...data.romanticIntro.paragraphs],
        romantic_intro_cta_label: data.romanticIntro.ctaLabel,
      },
      { onConflict: 'template_id' },
    );

    if (settingsError) {
      return NextResponse.json({ error: settingsError.message }, { status: 500 });
    }

    if (newVisitorPassword) {
      const { error: passwordError } = await admin.rpc('set_site_password', {
        new_password: newVisitorPassword,
        target_site_id: siteId,
      });
      if (passwordError) {
        return NextResponse.json(
          {
            error:
              'تعذر تحديث كلمة مرور الزوار. تأكد من تشغيل SQL migrations في Supabase SQL Editor.',
          },
          { status: 500 },
        );
      }
    }

    if (siteId !== PRIMARY_SITE_ID) {
      return NextResponse.json({ ok: true, websiteData: data }, { status: 200 });
    }

    // 2. Upsert website_sections with order and sanitized content
    const order = data.sectionOrder?.length ? data.sectionOrder : DEFAULT_SECTION_ORDER;
    const sectionContentMap: Record<SectionKey, unknown> = {
      opening: {
        ...data.sections.opening.data,
        leftFrame: serializeMedia(data.sections.opening.data.leftFrame),
        rightFrame: serializeMedia(data.sections.opening.data.rightFrame),
        centerFrame: serializeMedia(data.sections.opening.data.centerFrame),
      },
      counter: data.sections.counter.data,
      firstMonth: {
        ...data.sections.firstMonth.data,
        photo: serializeMedia(data.sections.firstMonth.data.photo),
      },
      memories: {
        eyebrow: data.sections.memories.data.eyebrow,
        title: data.sections.memories.data.title,
        subtitle: data.sections.memories.data.subtitle,
        footerHint: data.sections.memories.data.footerHint,
      },
      tornNote: {
        ...data.sections.tornNote.data,
        backdropPhoto: serializeMedia(data.sections.tornNote.data.backdropPhoto),
        tapedPhoto: serializeMedia(data.sections.tornNote.data.tapedPhoto),
      },
      envelope: data.sections.envelope.data,
      photoStrip: {
        ...data.sections.photoStrip.data,
        topFrame: serializeMedia(data.sections.photoStrip.data.topFrame),
        bottomFrame: serializeMedia(data.sections.photoStrip.data.bottomFrame),
      },
      future: {
        eyebrow: data.sections.future.data.eyebrow,
        title: data.sections.future.data.title,
        greeting: data.sections.future.data.greeting,
        message: data.sections.future.data.message,
        quote: data.sections.future.data.quote,
        replayLabel: data.sections.future.data.replayLabel,
      },
    };

    const sectionRows = order.map((key, index) => ({
      section_key: key,
      section_type: data.sections[key].type,
      enabled: data.sections[key].enabled,
      sort_order: index,
      content: sectionContentMap[key] as Json,
    }));

    const { error: sectionsError } = await admin
      .from('website_sections')
      .upsert(sectionRows, { onConflict: 'section_key' });

    if (sectionsError) {
      return NextResponse.json({ error: sectionsError.message }, { status: 500 });
    }

    // 3. Sync memories (delete removed rows, upsert existing, insert new)
    const { data: existingMemories } = await admin.from('memories').select('id');
    const incomingExistingIds = new Set(
      data.sections.memories.data.items.map((m) => m.id).filter((id) => isUuid(id)),
    );
    const idsToDelete = (existingMemories ?? [])
      .map((m) => m.id)
      .filter((id) => !incomingExistingIds.has(id));

    if (idsToDelete.length > 0) {
      await admin.from('memories').delete().in('id', idsToDelete);
    }

    const existingMemoryRows = data.sections.memories.data.items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => isUuid(item.id))
      .map(({ item, index }) => ({
        id: item.id,
        sort_order: index,
        memory_number: item.number ?? String(index + 1).padStart(2, '0'),
        title: item.title ?? null,
        date_label: item.date ?? null,
        note: item.note ?? null,
        romantic_message: item.romanticMessage ?? null,
        image_path:
          item.media.storagePath ?? (item.media.src.startsWith('/') ? item.media.src : null),
        image_alt: item.media.alt || item.title || 'ذكرى',
        is_published: item.isPublished ?? true,
      }));

    const newMemoryRows = data.sections.memories.data.items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !isUuid(item.id))
      .map(({ item, index }) => ({
        sort_order: index,
        memory_number: item.number ?? String(index + 1).padStart(2, '0'),
        title: item.title ?? null,
        date_label: item.date ?? null,
        note: item.note ?? null,
        romantic_message: item.romanticMessage ?? null,
        image_path:
          item.media.storagePath ?? (item.media.src.startsWith('/') ? item.media.src : null),
        image_alt: item.media.alt || item.title || 'ذكرى',
        is_published: item.isPublished ?? true,
      }));

    if (existingMemoryRows.length > 0) {
      const { error: upsertError } = await admin.from('memories').upsert(existingMemoryRows);
      if (upsertError) {
        return NextResponse.json({ error: upsertError.message }, { status: 500 });
      }
    }

    if (newMemoryRows.length > 0) {
      const { error: insertError } = await admin.from('memories').insert(newMemoryRows);
      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    // 4. Sync personal voice message
    const audio = data.sections.future.data.audio;
    const { data: existingAudio } = await admin
      .from('audio_messages')
      .select('id')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const audioRow = {
      ...(existingAudio?.id ? { id: existingAudio.id } : {}),
      title: audio.title,
      description: audio.description ?? null,
      storage_path: audio.storagePath ?? null,
      mime_type: audio.mimeType ?? null,
      file_size_bytes: audio.fileSizeBytes ?? null,
      duration_seconds: audio.durationSeconds ?? null,
      is_enabled: audio.enabled,
    };

    const { error: audioError } = await admin.from('audio_messages').upsert(audioRow);
    if (audioError) {
      return NextResponse.json({ error: audioError.message }, { status: 500 });
    }

    const refreshed = await getWebsiteTemplateData(undefined, { includeDrafts: true });
    return NextResponse.json({ ok: true, websiteData: refreshed }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'حدث خطأ أثناء حفظ البيانات.' }, { status: 500 });
  }
}
