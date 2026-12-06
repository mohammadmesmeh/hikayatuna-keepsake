'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import type { CoupleProfile, RomanticIntroData } from '../types/template.types';

interface RomanticIntroScreenProps {
  couple: CoupleProfile;
  data: RomanticIntroData;
  onContinue: () => void;
}

export function RomanticIntroScreen({ couple, data, onContinue }: RomanticIntroScreenProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.65, ease: 'easeInOut' }}
      className="fixed inset-0 z-[60] bg-warm-parchment text-espresso-brown flex items-center justify-center p-6 overflow-y-auto"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,246,235,0.95)_0%,rgba(239,230,213,0.85)_65%,rgba(216,201,175,0.92)_100%)] pointer-events-none"
      />

      <article className="relative z-10 w-full max-w-lg rounded-2xl border border-light-outline-variant bg-antique-cream/90 p-7 sm:p-10 shadow-[0_28px_70px_rgba(30,20,16,0.16)] text-center flex flex-col items-center gap-6 my-auto">
        <div className="flex flex-col items-center gap-2">
          <div className="inline-flex items-center gap-2 text-muted-burgundy">
            <Sparkles className="w-4 h-4 text-aged-gold" aria-hidden="true" />
            <span
              dir="ltr"
              className="font-editorial text-editorial-eyebrow uppercase tracking-[0.24em]"
            >
              {data.eyebrow}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl leading-[1.35] text-muted-burgundy">
            {data.title}
          </h1>
          <div className="w-16 h-px bg-aged-gold/60 mt-1" />
        </div>

        <div className="flex flex-col gap-3.5 font-body text-body-lg text-espresso-brown leading-relaxed text-pretty max-w-prose">
          {data.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="pt-2 flex flex-col items-center gap-4 w-full">
          <button
            type="button"
            onClick={onContinue}
            className="w-full max-w-xs inline-flex items-center justify-center gap-2 min-h-12 px-8 py-3.5 rounded-full bg-muted-burgundy text-antique-cream font-label text-lg font-bold shadow-[0_14px_34px_rgba(92,36,43,0.28)] cursor-pointer hover:opacity-95 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-muted-burgundy"
          >
            <span>{data.ctaLabel}</span>
          </button>

          <span
            dir="ltr"
            className="font-editorial italic text-base text-light-outline"
          >
            {couple.groomNameEn} &amp; {couple.brideNameEn}
          </span>
        </div>
      </article>
    </motion.div>
  );
}
