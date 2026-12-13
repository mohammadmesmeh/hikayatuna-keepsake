import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/types';
import { DEFAULT_WEBSITE_DATA } from '../data/defaultTemplateData';
import type { MemoryItem, WebsiteTemplateData } from '../types/template.types';

type PublicSiteSettings = Database['public']['Views']['public_site_settings']['Row'];
type MemoryRow = Database['public']['Tables']['memories']['Row'];
type AudioMessageRow = Database['public']['Tables']['audio_messages']['Row'];
type SectionRow = Database['public']['Tables']['website_sections']['Row'];

function resolveStoragePublicUrl(
  supabaseUrl: string,
  bucket: 'memories' | 'audio',
  path: string | null,
): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  const cleanPath = path.replace(/^\/+/, '');
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

function mapMemories(rows: MemoryRow[] | null, supabaseUrl: string): readonly MemoryItem[] {
  if (!rows || rows.length === 0) {
    return DEFAULT_WEBSITE_DATA.sections.memories.data.items;
  }

  return rows.map((row, index) => ({
    id: row.id,
    number: row.memory_number ?? String(index + 1).padStart(2, '0'),
    title: row.title ?? undefined,
    date: row.date_label ?? undefined,
    note: row.note ?? undefined,
    romanticMessage: row.romantic_message ?? undefined,
    media: {
      id: `memory-media-${row.id}`,
      src: resolveStoragePublicUrl(supabaseUrl, 'memories', row.image_path),
      alt: row.image_alt || row.title || 'ذكرى',
      fallbackLabel: row.title ?? undefined,
    },
  }));
}

function applySectionOverrides(
  base: WebsiteTemplateData['sections'],
  rows: SectionRow[] | null,
): WebsiteTemplateData['sections'] {
  if (!rows || rows.length === 0) return base;

  const byKey = new Map(rows.map((r) => [r.section_key, r]));
  const isEnabled = (key: string, fallback: boolean) => byKey.get(key)?.enabled ?? fallback;

  return {
    opening: { ...base.opening, enabled: isEnabled('opening', base.opening.enabled) },
    firstMonth: { ...base.firstMonth, enabled: isEnabled('firstMonth', base.firstMonth.enabled) },
    memories: { ...base.memories, enabled: isEnabled('memories', base.memories.enabled) },
    tornNote: { ...base.tornNote, enabled: isEnabled('tornNote', base.tornNote.enabled) },
    envelope: { ...base.envelope, enabled: isEnabled('envelope', base.envelope.enabled) },
    photoStrip: { ...base.photoStrip, enabled: isEnabled('photoStrip', base.photoStrip.enabled) },
    counter: { ...base.counter, enabled: isEnabled('counter', base.counter.enabled) },
    future: { ...base.future, enabled: isEnabled('future', base.future.enabled) },
  };
}

/**
 * Resolves template data from Supabase when configured, gracefully falling
 * back to `DEFAULT_WEBSITE_DATA` whenever env vars are missing or queries fail.
 */
export async function getWebsiteTemplateData(
  slug?: string,
): Promise<WebsiteTemplateData> {
  void slug;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const supabase = await createSupabaseServerClient();

  if (!supabase || !supabaseUrl) {
    return DEFAULT_WEBSITE_DATA;
  }

  try {
    const [settingsRes, sectionsRes, memoriesRes, audioRes] = await Promise.all([
      supabase.from('public_site_settings').select('*').limit(1).maybeSingle(),
      supabase.from('website_sections').select('*').order('sort_order', { ascending: true }),
      supabase
        .from('memories')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('audio_messages')
        .select('*')
        .eq('is_enabled', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const settings = settingsRes.data as PublicSiteSettings | null;
    const sectionRows = sectionsRes.data as SectionRow[] | null;
    const memoryRows = memoriesRes.data as MemoryRow[] | null;
    const audioRow = audioRes.data as AudioMessageRow | null;

    const mergedSections = applySectionOverrides(DEFAULT_WEBSITE_DATA.sections, sectionRows);
    const mappedMemories = mapMemories(memoryRows, supabaseUrl);

    const audioUrl = audioRow?.storage_path
      ? resolveStoragePublicUrl(supabaseUrl, 'audio', audioRow.storage_path)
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
      sections: {
        ...mergedSections,
        memories: {
          ...mergedSections.memories,
          data: {
            ...mergedSections.memories.data,
            items: mappedMemories,
          },
        },
        future: {
          ...mergedSections.future,
          data: {
            ...mergedSections.future.data,
            audio: {
              url: audioUrl,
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
