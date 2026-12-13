import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/types';
import { DEFAULT_WEBSITE_DATA } from '../data/defaultTemplateData';
import {
  DEFAULT_SECTION_ORDER,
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

async function resolvePrivateMediaUrl(
  bucket: 'memories' | 'audio',
  path: string | null,
): Promise<string> {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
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

async function mapMemories(rows: MemoryRow[] | null): Promise<readonly MemoryItem[]> {
  if (!rows || rows.length === 0) {
    return DEFAULT_WEBSITE_DATA.sections.memories.data.items;
  }

  return Promise.all(
    rows.map(async (row, index) => ({
      id: row.id,
      number: row.memory_number ?? String(index + 1).padStart(2, '0'),
      title: row.title ?? undefined,
      date: row.date_label ?? undefined,
      note: row.note ?? undefined,
      romanticMessage: row.romantic_message ?? undefined,
      isPublished: row.is_published,
      media: {
        id: `memory-media-${row.id}`,
        src: await resolvePrivateMediaUrl('memories', row.image_path),
        storagePath: row.image_path ?? undefined,
        alt: row.image_alt || row.title || 'ذكرى',
        fallbackLabel: row.title ?? undefined,
      },
    })),
  );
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

async function resolveMediaFrame(media: WebsiteMedia): Promise<WebsiteMedia> {
  const pathCandidate = media.storagePath || media.src;
  if (!pathCandidate) return media;
  if (pathCandidate.startsWith('http://') || pathCandidate.startsWith('https://') || pathCandidate.startsWith('/')) {
    return media;
  }

  const signed = await resolvePrivateMediaUrl('memories', pathCandidate);
  return {
    ...media,
    storagePath: pathCandidate,
    src: signed,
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

async function resolveSectionsMedia(
  sections: WebsiteTemplateData['sections'],
): Promise<WebsiteTemplateData['sections']> {
  const [
    openingLeft,
    openingRight,
    openingCenter,
    firstMonthPhoto,
    tornBackdrop,
    tornTaped,
    stripTop,
    stripBottom,
  ] = await Promise.all([
    resolveMediaFrame(sections.opening.data.leftFrame),
    resolveMediaFrame(sections.opening.data.rightFrame),
    resolveMediaFrame(sections.opening.data.centerFrame),
    resolveMediaFrame(sections.firstMonth.data.photo),
    resolveMediaFrame(sections.tornNote.data.backdropPhoto),
    resolveMediaFrame(sections.tornNote.data.tapedPhoto),
    resolveMediaFrame(sections.photoStrip.data.topFrame),
    resolveMediaFrame(sections.photoStrip.data.bottomFrame),
  ]);

  return {
    ...sections,
    opening: {
      ...sections.opening,
      data: {
        ...sections.opening.data,
        leftFrame: openingLeft,
        rightFrame: openingRight,
        centerFrame: openingCenter,
      },
    },
    firstMonth: {
      ...sections.firstMonth,
      data: {
        ...sections.firstMonth.data,
        photo: firstMonthPhoto,
      },
    },
    tornNote: {
      ...sections.tornNote,
      data: {
        ...sections.tornNote.data,
        backdropPhoto: tornBackdrop,
        tapedPhoto: tornTaped,
      },
    },
    photoStrip: {
      ...sections.photoStrip,
      data: {
        ...sections.photoStrip.data,
        topFrame: stripTop,
        bottomFrame: stripBottom,
      },
    },
  };
}

/**
 * Returns ONLY public gate labels (LoveGate + PasswordGate) for unauthenticated visitors.
 * Contains zero private memories, letters, dates, or media URLs.
 */
export async function getPublicGateData(): Promise<PublicGateData> {
  const defaultGate: PublicGateData = {
    metadata: DEFAULT_WEBSITE_DATA.metadata,
    coupleNames: {
      groomNameEn: DEFAULT_WEBSITE_DATA.couple.groomNameEn,
      brideNameEn: DEFAULT_WEBSITE_DATA.couple.brideNameEn,
    },
    loveGate: DEFAULT_WEBSITE_DATA.loveGate,
    passwordGate: DEFAULT_WEBSITE_DATA.passwordGate,
  };

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return defaultGate;
  }

  try {
    const { data: settings } = await supabase
      .from('public_site_settings')
      .select(
        'site_title, site_description, groom_name_en, bride_name_en, love_gate_question, love_gate_accept_label, love_gate_decline_label, love_gate_hints, password_gate_eyebrow, password_gate_title, password_gate_subtitle, password_gate_placeholder, password_gate_submit_label, password_gate_error_message',
      )
      .limit(1)
      .maybeSingle();

    if (!settings) {
      return defaultGate;
    }

    return {
      metadata: {
        title: settings.site_title ?? defaultGate.metadata.title,
        description: settings.site_description ?? defaultGate.metadata.description,
        locale: 'ar',
        direction: 'rtl',
      },
      coupleNames: {
        groomNameEn: settings.groom_name_en ?? defaultGate.coupleNames.groomNameEn,
        brideNameEn: settings.bride_name_en ?? defaultGate.coupleNames.brideNameEn,
      },
      loveGate: {
        question: settings.love_gate_question ?? defaultGate.loveGate.question,
        acceptLabel: settings.love_gate_accept_label ?? defaultGate.loveGate.acceptLabel,
        declineLabel: settings.love_gate_decline_label ?? defaultGate.loveGate.declineLabel,
        hints:
          settings.love_gate_hints && settings.love_gate_hints.length > 0
            ? settings.love_gate_hints
            : defaultGate.loveGate.hints,
      },
      passwordGate: {
        eyebrow: settings.password_gate_eyebrow ?? defaultGate.passwordGate.eyebrow,
        title: settings.password_gate_title ?? defaultGate.passwordGate.title,
        subtitle: settings.password_gate_subtitle ?? defaultGate.passwordGate.subtitle,
        placeholder: settings.password_gate_placeholder ?? defaultGate.passwordGate.placeholder,
        submitLabel: settings.password_gate_submit_label ?? defaultGate.passwordGate.submitLabel,
        checkingLabel: defaultGate.passwordGate.checkingLabel,
        errorMessage:
          settings.password_gate_error_message ?? defaultGate.passwordGate.errorMessage,
      },
    };
  } catch {
    return defaultGate;
  }
}

/**
 * Resolves full private template data for authenticated visitors only.
 * Always verify `hasValidSession()` on the server before calling this function.
 */
export async function getWebsiteTemplateData(
  slug?: string,
  options?: { includeDrafts?: boolean },
): Promise<WebsiteTemplateData> {
  void slug;

  const includeDrafts = Boolean(options?.includeDrafts);
  const supabase = includeDrafts
    ? (createSupabaseAdminClient() ?? (await createSupabaseServerClient()))
    : await createSupabaseServerClient();

  if (!supabase) {
    return DEFAULT_WEBSITE_DATA;
  }

  try {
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
      supabase.from('public_site_settings').select('*').limit(1).maybeSingle(),
      supabase.from('website_sections').select('*').order('sort_order', { ascending: true }),
      filteredMemoriesQuery,
      filteredAudioQuery.maybeSingle(),
    ]);

    const settings = settingsRes.data as PublicSiteSettings | null;
    const sectionRows = sectionsRes.data as SectionRow[] | null;
    const memoryRows = memoriesRes.data as MemoryRow[] | null;
    const audioRow = audioRes.data as AudioMessageRow | null;

    const { sections: overriddenSections, sectionOrder } = applySectionOverrides(
      DEFAULT_WEBSITE_DATA.sections,
      sectionRows,
    );
    const resolvedSections = await resolveSectionsMedia(overriddenSections);
    const mappedMemories = await mapMemories(memoryRows);

    const audioUrl = audioRow?.storage_path
      ? await resolvePrivateMediaUrl('audio', audioRow.storage_path)
      : DEFAULT_WEBSITE_DATA.sections.future.data.audio.url;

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
