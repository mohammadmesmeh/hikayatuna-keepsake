'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Plus } from 'lucide-react';
import type { SectionKey } from '@/features/template/types/template.types';
import { SECTION_LABELS } from './SectionInlineEditor';

const SECTIONS_WITH_IMAGES = new Set<SectionKey>([
  'opening',
  'firstMonth',
  'memories',
  'tornNote',
  'photoStrip',
]);

interface SectionEditOverlayProps {
  sectionKey: SectionKey;
  enabled: boolean;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggleEnabled: () => void;
  onOpenEditor: () => void;
}

export function SectionEditOverlay({
  sectionKey,
  enabled,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onToggleEnabled,
  onOpenEditor,
}: SectionEditOverlayProps) {
  const hasImages = SECTIONS_WITH_IMAGES.has(sectionKey);

  return (
    <div
      className="relative z-40 mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 border-y border-aged-gold/30 bg-espresso-brown/90 px-4 py-2 text-cream-text backdrop-blur-md"
      data-testid={`section-edit-bar-${sectionKey}`}
    >
      <div className="flex items-center gap-2">
        <span className="font-arabic-modern text-xs font-semibold text-aged-gold">
          {SECTION_LABELS[sectionKey]}
        </span>
        {!enabled && (
          <span className="rounded-full bg-muted-burgundy/60 px-2 py-0.5 font-arabic-modern text-[10px] text-soft-cream">
            مخفي عن الزوار
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenEditor}
          className="inline-flex items-center gap-1 rounded-full border border-aged-gold/45 bg-muted-burgundy/70 px-2.5 py-1 font-arabic-modern text-[11px] text-cream-text transition hover:bg-muted-burgundy"
        >
          <Plus className="h-3 w-3" />
          <span>إضافة / تعديل نص</span>
        </button>

        {hasImages && (
          <button
            type="button"
            onClick={onOpenEditor}
            className="inline-flex items-center gap-1 rounded-full border border-aged-gold/45 bg-espresso-brown px-2.5 py-1 font-arabic-modern text-[11px] text-aged-gold transition hover:bg-aged-gold hover:text-espresso-brown"
          >
            <ImagePlus className="h-3 w-3" />
            <span>+ صورة</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleEnabled}
          className="inline-flex items-center gap-1 rounded-full border border-aged-gold/30 px-2 py-1 font-arabic-modern text-[11px] text-soft-cream hover:text-cream-text"
          aria-label={enabled ? 'إخفاء القسم' : 'إظهار القسم'}
        >
          {enabled ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
        </button>

        <button
          type="button"
          disabled={isFirst}
          onClick={onMoveUp}
          className="rounded-full border border-aged-gold/30 p-1 text-soft-cream disabled:opacity-30"
          aria-label="تحريك القسم للأعلى"
        >
          <ArrowUp className="h-3 w-3" />
        </button>

        <button
          type="button"
          disabled={isLast}
          onClick={onMoveDown}
          className="rounded-full border border-aged-gold/30 p-1 text-soft-cream disabled:opacity-30"
          aria-label="تحريك القسم للأسفل"
        >
          <ArrowDown className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
