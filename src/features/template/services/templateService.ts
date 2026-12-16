import { PRIMARY_SITE_ID } from '@/lib/config/sites';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/types';
import { DEFAULT_WEBSITE_DATA } from '../data/defaultTemplateData';
import {
  DEFAULT_SECTION_ORDER,
  type E2EEEncryptedPackage,
  type MemoryItem,
  type PublicGateData,
  type SectionKey,
  type WebsiteMedia,
  type WebsiteTemplateData,
} from '../types/template.types';

type PublicSiteSettings = Database['public']['Views']['public_site_settings']['Row'];
type MemoryRow = Database['public']['Tables']['memories']['Row'];
type AudioMessageRow = Database['public']['Tables']['audio_messages']['Row'];
type SectionRow = Database['public']['Tables']['website_sections']['Row'];

const SIGNED_URL_TTL_SECONDS = 3600; // 1 hour

function isExternalOrLocalPath(path: string): boolean {
  return path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/');
}

async function resolvePrivateMediaUrl(
  bucket: 'memories' | 'audio',
  path: string | null,
): Promise<string> {
  if (!path) return '';
  if (isExternalOrLocalPath(path)) {
    return path;
  }

  const cleanPath = path.replace(/^\/+/, '');
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return '';
  }

  const { data, error } = await admin.storage
    .from(bucket)
    .createSignedUrl(cleanPath, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    return '';
  }

  return data.signedUrl;
}

async function resolveBatchPrivateMediaUrls(
  bucket: 'memories' | 'audio',
  paths: readonly (string | null | undefined)[],
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const uniquePaths = Array.from(
    new Set(
      paths
        .filter((p): p is string => Boolean(p && !isExternalOrLocalPath(p)))
        .map((p) => p.replace(/^\/+/, '')),
    ),
  );

  if (uniquePaths.length === 0) return result;

  const admin = createSupabaseAdminClient();
  if (!admin) return result;

  const { data, error } = await admin.storage
    .from(bucket)
    .createSignedUrls(uniquePaths, SIGNED_URL_TTL_SECONDS);

  if (error || !data) return result;

  for (const item of data) {
    if (item.path && item.signedUrl && !item.error) {
      result.set(item.path, item.signedUrl);
    }
  }
  return result;
}

function mapMemories(
  rows: MemoryRow[] | null,
  signedUrlMap: Map<string, string>,
): readonly MemoryItem[] {
  if (!rows || rows.length === 0) {
    return DEFAULT_WEBSITE_DATA.sections.memories.data.items;
  }

  return rows.map((row, index) => {
    const rawPath = row.image_path;
    let resolvedSrc = '';
    if (rawPath) {
      resolvedSrc = isExternalOrLocalPath(rawPath)
        ? rawPath
        : (signedUrlMap.get(rawPath.replace(/^\/+/, '')) ?? '');
    }

    return {
      id: row.id,
      number: row.memory_number ?? String(index + 1).padStart(2, '0'),
      title: row.title ?? undefined,
      date: row.date_label ?? undefined,
      note: row.note ?? undefined,
      romanticMessage: row.romantic_message ?? undefined,
      isPublished: row.is_published,
      media: {
        id: `memory-media-${row.id}`,
        src: resolvedSrc,
        storagePath: rawPath ?? undefined,
        alt: row.image_alt || row.title || 'ذكرى',
        fallbackLabel: row.title ?? undefined,
      },
    };
  });
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeSectionData<T>(baseData: T, override: unknown): T {
  if (!isPlainRecord(override) || !isPlainRecord(baseData)) {
    return baseData;
  }

  const merged: Record<string, unknown> = { ...baseData };
  for (const [key, val] of Object.entries(override)) {
    if (val === undefined || val === null) continue;
    const existing = merged[key];
    if (isPlainRecord(existing) && isPlainRecord(val)) {
      merged[key] = { ...existing, ...val };
    } else {
      merged[key] = val;
    }
  }
  return merged as T;
}

function resolveMediaFrame(media: WebsiteMedia, signedUrlMap: Map<string, string>): WebsiteMedia {
  const pathCandidate = media.storagePath || media.src;
  if (!pathCandidate) return media;
  if (isExternalOrLocalPath(pathCandidate)) {
    return media;
  }

  const cleanPath = pathCandidate.replace(/^\/+/, '');
  return {
    ...media,
    storagePath: pathCandidate,
    src: signedUrlMap.get(cleanPath) ?? '',
  };
}

function applySectionOverrides(
  base: WebsiteTemplateData['sections'],
  rows: SectionRow[] | null,
): { sections: WebsiteTemplateData['sections']; sectionOrder: readonly SectionKey[] } {
  if (!rows || rows.length === 0) {
    return { sections: base, sectionOrder: DEFAULT_SECTION_ORDER };
  }

  const byKey = new Map(rows.map((r) => [r.section_key, r]));
  const getSection = <K extends SectionKey>(key: K): WebsiteTemplateData['sections'][K] => {
    const row = byKey.get(key);
    const current = base[key];
    if (!row) return current;
    return {
      ...current,
      enabled: row.enabled,
      data: mergeSectionData(current.data, row.content),
    };
  };

  const validKeys = new Set<SectionKey>(DEFAULT_SECTION_ORDER);
  const orderedFromDb = rows
    .filter((r): r is SectionRow & { section_key: SectionKey } =>
      validKeys.has(r.section_key as SectionKey),
    )
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((r) => r.section_key);

  const missingKeys = DEFAULT_SECTION_ORDER.filter((k) => !orderedFromDb.includes(k));

  return {
    sections: {
      opening: getSection('opening'),
      firstMonth: getSection('firstMonth'),
      memories: getSection('memories'),
      tornNote: getSection('tornNote'),
      envelope: getSection('envelope'),
      photoStrip: getSection('photoStrip'),
      counter: getSection('counter'),
      future: getSection('future'),
    },
    sectionOrder: [...orderedFromDb, ...missingKeys],
  };
}

function collectSectionMemoryPaths(sections: WebsiteTemplateData['sections']): string[] {
  const frames = [
    sections.opening.data.leftFrame,
    sections.opening.data.rightFrame,
    sections.opening.data.centerFrame,
    sections.firstMonth.data.photo,
    sections.tornNote.data.backdropPhoto,
    sections.tornNote.data.tapedPhoto,
    sections.photoStrip.data.topFrame,
    sections.photoStrip.data.bottomFrame,
  ];
  return frames
    .map((f) => f.storagePath || f.src)
    .filter((p): p is string => Boolean(p && !isExternalOrLocalPath(p)));
}

function resolveSectionsMedia(
  sections: WebsiteTemplateData['sections'],
  signedUrlMap: Map<string, string>,
): WebsiteTemplateData['sections'] {
  return {
    ...sections,
    opening: {
      ...sections.opening,
      data: {
        ...sections.opening.data,
        leftFrame: resolveMediaFrame(sections.opening.data.leftFrame, signedUrlMap),
        rightFrame: resolveMediaFrame(sections.opening.data.rightFrame, signedUrlMap),
        centerFrame: resolveMediaFrame(sections.opening.data.centerFrame, signedUrlMap),
      },
    },
    firstMonth: {
      ...sections.firstMonth,
      data: {
        ...sections.firstMonth.data,
        photo: resolveMediaFrame(sections.firstMonth.data.photo, signedUrlMap),
      },
    },
    tornNote: {
      ...sections.tornNote,
      data: {
        ...sections.tornNote.data,
        backdropPhoto: resolveMediaFrame(sections.tornNote.data.backdropPhoto, signedUrlMap),
        tapedPhoto: resolveMediaFrame(sections.tornNote.data.tapedPhoto, signedUrlMap),
      },
    },
    photoStrip: {
      ...sections.photoStrip,
      data: {
        ...sections.photoStrip.data,
        topFrame: resolveMediaFrame(sections.photoStrip.data.topFrame, signedUrlMap),
        bottomFrame: resolveMediaFrame(sections.photoStrip.data.bottomFrame, signedUrlMap),
      },
    },
  };
}

/**
 * Returns ONLY public gate labels (LoveGate + PasswordGate) for unauthenticated visitors.
 * Contains zero private memories, letters, dates, or media URLs.
 */
export async function getPublicGateData(
  siteId: string = PRIMARY_SITE_ID,
): Promise<PublicGateData> {
  const defaultGate: PublicGateData = {
    metadata: DEFAULT_WEBSITE_DATA.metadata,
    coupleNames: {
      groomNameEn: DEFAULT_WEBSITE_DATA.couple.groomNameEn,
      brideNameEn: DEFAULT_WEBSITE_DATA.couple.brideNameEn,
    },
    loveGate: DEFAULT_WEBSITE_DATA.loveGate,
    passwordGate: DEFAULT_WEBSITE_DATA.passwordGate,
    e2eeEnabled: false,
    kdfSalt: null,
    ownerPasswordConfigured: false,
  };

  const supabase = createSupabaseAdminClient() ?? (await createSupabaseServerClient());
  if (!supabase) {
    return defaultGate;
  }

  try {
    const { data: settings, error } = await supabase
      .from('public_site_settings')
      .select('*')
      .eq('template_id', siteId)
      .limit(1)
      .maybeSingle();

    if (error || !settings) {
      return defaultGate;
    }

    const row = settings as PublicSiteSettings & {
      e2ee_enabled?: boolean;
      kdf_salt?: string | null;
      owner_password_configured?: boolean;
    };

    return {
      metadata: {
        title: row.site_title ?? defaultGate.metadata.title,
        description: row.site_description ?? defaultGate.metadata.description,
        locale: 'ar',
        direction: 'rtl',
      },
      coupleNames: {
        groomNameEn: row.groom_name_en ?? defaultGate.coupleNames.groomNameEn,
        brideNameEn: row.bride_name_en ?? defaultGate.coupleNames.brideNameEn,
      },
      loveGate: {
        question: row.love_gate_question ?? defaultGate.loveGate.question,
        acceptLabel: row.love_gate_accept_label ?? defaultGate.loveGate.acceptLabel,
        declineLabel: row.love_gate_decline_label ?? defaultGate.loveGate.declineLabel,
        hints:
          row.love_gate_hints && row.love_gate_hints.length > 0
            ? row.love_gate_hints
            : defaultGate.loveGate.hints,
      },
      passwordGate: {
        eyebrow: row.password_gate_eyebrow ?? defaultGate.passwordGate.eyebrow,
        title: row.password_gate_title ?? defaultGate.passwordGate.title,
        subtitle: row.password_gate_subtitle ?? defaultGate.passwordGate.subtitle,
        placeholder: row.password_gate_placeholder ?? defaultGate.passwordGate.placeholder,
        submitLabel: row.password_gate_submit_label ?? defaultGate.passwordGate.submitLabel,
        checkingLabel: defaultGate.passwordGate.checkingLabel,
        errorMessage:
          row.password_gate_error_message ?? defaultGate.passwordGate.errorMessage,
      },
      e2eeEnabled: Boolean(row.e2ee_enabled),
      kdfSalt: row.kdf_salt ?? null,
      ownerPasswordConfigured: Boolean(row.owner_password_configured),
    };
  } catch {
    return defaultGate;
  }
}

/**
 * Returns the encrypted E2EE package (wrapped DEK + ciphertext + signed URLs for encrypted blobs).
 * Always verify `hasValidSession()` on the server before calling this function.
 */
export async function getE2EEEncryptedPackage(
  siteId: string = PRIMARY_SITE_ID,
  isOwner: boolean = false,
): Promise<E2EEEncryptedPackage | null> {
  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  try {
    const { data: settings, error } = await admin
      .from('site_settings')
      .select('e2ee_enabled, kdf_salt, wrapped_dek_owner, wrapped_dek_visitor, encrypted_payload')
      .eq('template_id', siteId)
      .limit(1)
      .maybeSingle();

    if (error || !settings || !settings.e2ee_enabled || !settings.kdf_salt || !settings.encrypted_payload) {
      return null;
    }

    const wrappedDek = isOwner ? settings.wrapped_dek_owner : settings.wrapped_dek_visitor;
    if (!wrappedDek) return null;

    const listSiteObjects = async (bucket: 'memories' | 'audio'): Promise<string[]> => {
      const folderRes = await admin.storage.from(bucket).list(siteId, { limit: 100 });
      const folderPaths = (folderRes.data ?? [])
        .filter((item) => Boolean(item.name && !item.name.startsWith('.') && item.id))
        .map((item) => `${siteId}/${item.name}`);

      if (siteId !== PRIMARY_SITE_ID) {
        return folderPaths;
      }

      // Primary site also includes legacy root-level files uploaded before multi-site folders
      const rootRes = await admin.storage.from(bucket).list('', { limit: 100 });
      const rootPaths = (rootRes.data ?? [])
        .filter((item) => Boolean(item.name && !item.name.startsWith('.') && item.id))
        .map((item) => item.name);

      return [...folderPaths, ...rootPaths];
    };

    const [memoryPaths, audioPaths] = await Promise.all([
      listSiteObjects('memories'),
      listSiteObjects('audio'),
    ]);

    const [memorySignedMap, audioSignedMap] = await Promise.all([
      resolveBatchPrivateMediaUrls('memories', memoryPaths),
      resolveBatchPrivateMediaUrls('audio', audioPaths),
    ]);

    const mediaSignedUrls: Record<string, string> = {};
    for (const [k, v] of memorySignedMap.entries()) {
      mediaSignedUrls[k] = v;
    }

    let audioSignedUrl = '';
    for (const [, v] of audioSignedMap.entries()) {
      audioSignedUrl = v;
      break;
    }
    for (const [k, v] of audioSignedMap.entries()) {
      mediaSignedUrls[k] = v;
    }

    return {
      kdfSalt: settings.kdf_salt,
      wrappedDek,
      encryptedPayload: settings.encrypted_payload,
      mediaSignedUrls,
      audioSignedUrl,
    };
  } catch {
    return null;
  }
}

/**
 * Resolves full private template data for authenticated visitors only.
 * Always verify `hasValidSession()` on the server before calling this function.
 */
export async function getWebsiteTemplateData(
  siteId: string = PRIMARY_SITE_ID,
  options?: { includeDrafts?: boolean },
): Promise<WebsiteTemplateData> {
  const includeDrafts = Boolean(options?.includeDrafts);
  const supabase = createSupabaseAdminClient() ?? (await createSupabaseServerClient());

  if (!supabase) {
    return { ...DEFAULT_WEBSITE_DATA, templateId: siteId };
  }

  try {
    const isPrimary = siteId === PRIMARY_SITE_ID;
    const memoriesQuery = supabase
      .from('memories')
      .select('*')
      .order('sort_order', { ascending: true });
    const filteredMemoriesQuery = includeDrafts
      ? memoriesQuery
      : memoriesQuery.eq('is_published', true);

    const audioQuery = supabase
      .from('audio_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1);
    const filteredAudioQuery = includeDrafts
      ? audioQuery
      : audioQuery.eq('is_enabled', true);

    const [settingsRes, sectionsRes, memoriesRes, audioRes] = await Promise.all([
      supabase.from('public_site_settings').select('*').eq('template_id', siteId).limit(1).maybeSingle(),
      isPrimary
        ? supabase.from('website_sections').select('*').order('sort_order', { ascending: true })
        : Promise.resolve({ data: null }),
      isPrimary ? filteredMemoriesQuery : Promise.resolve({ data: null }),
      isPrimary ? filteredAudioQuery.maybeSingle() : Promise.resolve({ data: null }),
    ]);

    const settings = settingsRes.data as PublicSiteSettings | null;
    const sectionRows = sectionsRes.data as SectionRow[] | null;
    const memoryRows = memoriesRes.data as MemoryRow[] | null;
    const audioRow = audioRes.data as AudioMessageRow | null;

    const { sections: overriddenSections, sectionOrder } = applySectionOverrides(
      DEFAULT_WEBSITE_DATA.sections,
      sectionRows,
    );

    const allMemoryPaths = [
      ...collectSectionMemoryPaths(overriddenSections),
      ...(memoryRows ?? []).map((m) => m.image_path),
    ];

    const [signedMemoryMap, audioUrl] = await Promise.all([
      resolveBatchPrivateMediaUrls('memories', allMemoryPaths),
      audioRow?.storage_path
        ? resolvePrivateMediaUrl('audio', audioRow.storage_path)
        : Promise.resolve(DEFAULT_WEBSITE_DATA.sections.future.data.audio.url),
    ]);

    const resolvedSections = resolveSectionsMedia(overriddenSections, signedMemoryMap);
    const mappedMemories = mapMemories(memoryRows, signedMemoryMap);

    return {
      templateId: settings?.template_id ?? DEFAULT_WEBSITE_DATA.templateId,
      metadata: {
        title: settings?.site_title ?? DEFAULT_WEBSITE_DATA.metadata.title,
        description: settings?.site_description ?? DEFAULT_WEBSITE_DATA.metadata.description,
        locale: 'ar',
        direction: 'rtl',
      },
      couple: {
        groomNameAr: settings?.groom_name_ar ?? DEFAULT_WEBSITE_DATA.couple.groomNameAr,
        groomNameEn: settings?.groom_name_en ?? DEFAULT_WEBSITE_DATA.couple.groomNameEn,
        brideNameAr: settings?.bride_name_ar ?? DEFAULT_WEBSITE_DATA.couple.brideNameAr,
        brideNameEn: settings?.bride_name_en ?? DEFAULT_WEBSITE_DATA.couple.brideNameEn,
        storyStartDate: settings?.story_start_date ?? DEFAULT_WEBSITE_DATA.couple.storyStartDate,
      },
      loveGate: {
        question: settings?.love_gate_question ?? DEFAULT_WEBSITE_DATA.loveGate.question,
        acceptLabel: settings?.love_gate_accept_label ?? DEFAULT_WEBSITE_DATA.loveGate.acceptLabel,
        declineLabel: settings?.love_gate_decline_label ?? DEFAULT_WEBSITE_DATA.loveGate.declineLabel,
        hints:
          settings?.love_gate_hints && settings.love_gate_hints.length > 0
            ? settings.love_gate_hints
            : DEFAULT_WEBSITE_DATA.loveGate.hints,
      },
      passwordGate: {
        eyebrow: settings?.password_gate_eyebrow ?? DEFAULT_WEBSITE_DATA.passwordGate.eyebrow,
        title: settings?.password_gate_title ?? DEFAULT_WEBSITE_DATA.passwordGate.title,
        subtitle: settings?.password_gate_subtitle ?? DEFAULT_WEBSITE_DATA.passwordGate.subtitle,
        placeholder:
          settings?.password_gate_placeholder ?? DEFAULT_WEBSITE_DATA.passwordGate.placeholder,
        submitLabel:
          settings?.password_gate_submit_label ?? DEFAULT_WEBSITE_DATA.passwordGate.submitLabel,
        checkingLabel: DEFAULT_WEBSITE_DATA.passwordGate.checkingLabel,
        errorMessage:
          settings?.password_gate_error_message ?? DEFAULT_WEBSITE_DATA.passwordGate.errorMessage,
      },
      romanticIntro: {
        eyebrow: settings?.romantic_intro_eyebrow ?? DEFAULT_WEBSITE_DATA.romanticIntro.eyebrow,
        title: settings?.romantic_intro_title ?? DEFAULT_WEBSITE_DATA.romanticIntro.title,
        paragraphs:
          settings?.romantic_intro_paragraphs && settings.romantic_intro_paragraphs.length > 0
            ? settings.romantic_intro_paragraphs
            : DEFAULT_WEBSITE_DATA.romanticIntro.paragraphs,
        ctaLabel: settings?.romantic_intro_cta_label ?? DEFAULT_WEBSITE_DATA.romanticIntro.ctaLabel,
      },
      sectionOrder,
      sections: {
        ...resolvedSections,
        memories: {
          ...resolvedSections.memories,
          data: {
            ...resolvedSections.memories.data,
            items: mappedMemories,
          },
        },
        future: {
          ...resolvedSections.future,
          data: {
            ...resolvedSections.future.data,
            audio: {
              url: audioUrl,
              storagePath: audioRow?.storage_path ?? undefined,
              title: audioRow?.title ?? DEFAULT_WEBSITE_DATA.sections.future.data.audio.title,
              description:
                audioRow?.description ??
                DEFAULT_WEBSITE_DATA.sections.future.data.audio.description,
              enabled: Boolean(audioUrl) && (audioRow?.is_enabled ?? false),
              durationSeconds: audioRow?.duration_seconds ?? undefined,
              mimeType: audioRow?.mime_type ?? undefined,
              fileSizeBytes: audioRow?.file_size_bytes ?? undefined,
            },
          },
        },
      },
    };
  } catch {
    return DEFAULT_WEBSITE_DATA;
  }
}
