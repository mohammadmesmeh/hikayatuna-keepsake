import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import { hasValidOwnerSession } from '@/lib/auth/session';
import { resolveSiteId } from '@/lib/config/sites';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const MEMORY_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/octet-stream',
]);
const AUDIO_MIME_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/aac',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/webm',
  'application/octet-stream',
]);

const MAX_MEMORY_BYTES = 12 * 1024 * 1024; // 12 MB (allows encrypted WebP/JPG overhead)
const MAX_AUDIO_BYTES = 28 * 1024 * 1024; // 28 MB
const SIGNED_URL_TTL_SECONDS = 3600;

function getExtensionFromMime(mime: string): string {
  switch (mime) {
    case 'application/octet-stream':
      return 'enc';
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'audio/mpeg':
      return 'mp3';
    case 'audio/mp4':
      return 'm4a';
    case 'audio/ogg':
      return 'ogg';
    case 'audio/wav':
      return 'wav';
    case 'audio/webm':
      return 'webm';
    default:
      return 'bin';
  }
}

export async function POST(request: Request) {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      {
        error:
          'مفتاح SUPABASE_SERVICE_ROLE_KEY غير مضاف في .env.local بعد. أضفه لتفعيل رفع الملفات إلى Supabase Storage.',
      },
      { status: 503 },
    );
  }

  try {
    const formData = await request.formData();
    const rawSiteId = formData.get('siteId');
    const siteId = resolveSiteId(typeof rawSiteId === 'string' ? rawSiteId : undefined);
    if (!siteId) {
      return NextResponse.json({ error: 'Invalid siteId' }, { status: 400 });
    }

    if (!(await hasValidOwnerSession(siteId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bucket = formData.get('bucket');
    const file = formData.get('file');
    const oldPath = formData.get('oldPath');

    if (bucket !== 'memories' && bucket !== 'audio') {
      return NextResponse.json({ error: 'Invalid storage bucket.' }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'لم يتم اختيار ملف صالح.' }, { status: 400 });
    }

    const allowedTypes = bucket === 'memories' ? MEMORY_MIME_TYPES : AUDIO_MIME_TYPES;
    const maxBytes = bucket === 'memories' ? MAX_MEMORY_BYTES : MAX_AUDIO_BYTES;

    if (!allowedTypes.has(file.type)) {
      return NextResponse.json(
        {
          error:
            bucket === 'memories'
              ? 'صيغة الصورة غير مدعومة. المسموح: JPG, PNG, WebP.'
              : 'صيغة الصوت غير مدعومة. المسموح: MP3, M4A, OGG, WAV, WebM.',
        },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > maxBytes) {
      return NextResponse.json(
        {
          error:
            bucket === 'memories'
              ? 'حجم الصورة يتجاوز الحد الأقصى (10 MB).'
              : 'حجم الملف الصوتي يتجاوز الحد الأقصى (25 MB).',
        },
        { status: 400 },
      );
    }

    const ext = getExtensionFromMime(file.type);
    const storagePath = `${siteId}/${Date.now()}-${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await admin.storage.from(bucket).upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    if (
      typeof oldPath === 'string' &&
      oldPath.trim() &&
      !oldPath.startsWith('http://') &&
      !oldPath.startsWith('https://') &&
      !oldPath.startsWith('/')
    ) {
      await admin.storage.from(bucket).remove([oldPath.trim()]);
    }

    const { data: signedData, error: signedError } = await admin.storage
      .from(bucket)
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);

    if (signedError || !signedData?.signedUrl) {
      return NextResponse.json({ error: 'تم الرفع لكن تعذر إنشاء رابط المعاينة.' }, { status: 500 });
    }

    return NextResponse.json(
      {
        path: storagePath,
        signedUrl: signedData.signedUrl,
        mimeType: file.type,
        fileSizeBytes: file.size,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json({ error: 'حدث خطأ أثناء رفع الملف.' }, { status: 500 });
  }
}
