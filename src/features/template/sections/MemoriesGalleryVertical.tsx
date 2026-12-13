'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { JournalImage } from '@/components/ui/JournalImage';
import { createScrollScene, gsap } from '@/lib/motion';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import type { MemoriesSectionData, MemoryItem } from '../types/template.types';

interface MemoriesGalleryVerticalProps {
  id: string;
  data: MemoriesSectionData;
}

export function MemoriesGalleryVertical({ id, data }: MemoriesGalleryVerticalProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const [activeModal, setActiveModal] = useState<MemoryItem | null>(null);

  useBodyScrollLock(Boolean(activeModal));

  const validMemories = useMemo(
    () =>
      data.items.filter((item) =>
        Boolean(item.id && (item.media?.src || item.title || item.note)),
      ),
    [data.items],
  );

  const openModal = (memory: MemoryItem, triggerEl: HTMLElement) => {
    lastTriggerRef.current = triggerEl;
    setActiveModal(memory);
  };

  const closeModal = () => {
    setActiveModal(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!activeModal) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModal(null);
        window.requestAnimationFrame(() => {
          lastTriggerRef.current?.focus();
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || validMemories.length === 0) return;

    return createScrollScene(section, () => {
      rowRefs.current.forEach((row) => {
        if (!row) return;
        gsap.from(row, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: row,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        });
      });
    });
  }, [validMemories.length]);

  if (validMemories.length === 0) {
    return null;
  }

  return (
    <>
      <section
        id={id}
        ref={sectionRef}
        className="relative w-full overflow-hidden bg-warm-chocolate/55 py-20 sm:py-24 px-5 sm:px-8"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-espresso-brown/55 via-warm-chocolate/30 to-espresso-brown/60 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto flex flex-col gap-16 sm:gap-20">
          {/* Editorial Section Header */}
          <header className="text-center flex flex-col items-center gap-2">
            <span
              dir="ltr"
              className="font-editorial text-editorial-eyebrow uppercase text-aged-gold tracking-[0.24em]"
            >
              {data.eyebrow}
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-4xl text-antique-cream text-balance">
              {data.title}
            </h2>
            <p className="font-handwritten text-handwritten-md text-warm-parchment/80 max-w-lg text-pretty">
              {data.subtitle}
            </p>
            <div className="w-16 h-px bg-aged-gold/45 mt-2" />
          </header>

          {/* Vertical Alternating Editorial Memories */}
          <div className="flex flex-col gap-16 sm:gap-24">
            {validMemories.map((memory, index) => {
              // In RTL grid: order-1 is RIGHT, order-2 is LEFT.
              // index 0 (1st): image LEFT (order-2), text RIGHT (order-1).
              // index 1 (2nd): image RIGHT (order-1), text LEFT (order-2).
              const isImageLeft = index % 2 === 0;
              const tiltClass = isImageLeft ? 'md:-rotate-2' : 'md:rotate-2';
              const displayNumber = memory.number || String(index + 1).padStart(2, '0');

              return (
                <article
                  key={memory.id}
                  ref={(el) => {
                    rowRefs.current[index] = el;
                  }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center"
                >
                  {/* Polaroid Photograph */}
                  <div
                    className={`md:col-span-6 flex justify-center ${
                      isImageLeft ? 'md:order-2' : 'md:order-1'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => openModal(memory, e.currentTarget)}
                      aria-label={`${memory.title || memory.media.alt} — اضغطي لتكبير الذكرى`}
                      className={`group relative w-full max-w-xs sm:max-w-sm bg-warm-parchment p-3 pb-8 rounded-sm border border-light-outline-variant shadow-[0_24px_60px_rgba(10,5,3,0.55)] cursor-pointer transition-transform duration-300 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aged-gold ${tiltClass}`}
                    >
                      <div className="relative w-full aspect-[4/5] overflow-hidden rounded-xs bg-espresso-brown">
                        <JournalImage
                          src={memory.media.src}
                          alt={memory.media.alt}
                          fallbackLabel={memory.title || memory.media.fallbackLabel}
                          sizes="(max-width: 768px) 85vw, 380px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-espresso-brown/80 text-aged-gold flex items-center justify-center backdrop-blur-xs opacity-90 group-hover:opacity-100">
                          <ZoomIn className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>

                      <div dir="ltr" className="pt-3 px-1 flex items-center justify-between text-right">
                        <span className="font-editorial text-editorial-eyebrow text-muted-burgundy tabular-nums">
                          {displayNumber}
                        </span>
                        {memory.date && (
                          <span className="font-editorial text-[11px] tracking-[0.18em] text-light-outline uppercase">
                            {memory.date}
                          </span>
                        )}
                      </div>
                    </button>
                  </div>

                  {/* Editorial Memory Details */}
                  <div
                    className={`md:col-span-6 flex flex-col gap-3 text-center md:text-right ${
                      isImageLeft ? 'md:order-1' : 'md:order-2'
                    }`}
                  >
                    <div className="flex items-center justify-center md:justify-start gap-3">
                      <span
                        dir="ltr"
                        className="font-editorial text-editorial-eyebrow text-aged-gold tracking-[0.22em] tabular-nums"
                      >
                        {displayNumber}
                        {memory.date ? ` · ${memory.date}` : ''}
                      </span>
                      <span className="hidden sm:inline-block w-10 h-px bg-aged-gold/40" />
                    </div>

                    {memory.title && (
                      <h3 className="font-display text-3xl sm:text-4xl text-antique-cream text-balance">
                        {memory.title}
                      </h3>
                    )}

                    {memory.note && (
                      <p className="font-body text-body-lg text-warm-parchment/90 leading-relaxed text-pretty max-w-md mx-auto md:mx-0">
                        {memory.note}
                      </p>
                    )}

                    {memory.romanticMessage && (
                      <p className="font-handwritten text-xl text-aged-gold/90 pt-1 text-pretty">
                        {memory.romanticMessage}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Footer Hint */}
          <footer className="text-center pt-4">
            <span
              dir="ltr"
              className="font-editorial text-xs tracking-[0.25em] text-aged-gold/75 uppercase"
            >
              {data.footerHint}
            </span>
          </footer>
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeModal.title || activeModal.media.alt}
          onClick={closeModal}
          className="fixed inset-0 z-50 bg-espresso-brown/85 backdrop-blur-md flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm bg-warm-parchment text-espresso-brown p-3 pb-6 rounded-sm border border-aged-gold/60 shadow-[0_32px_90px_rgba(0,0,0,0.8)]"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeModal}
              aria-label="إغلاق الصورة"
              className="absolute -top-3 -left-3 z-10 w-10 h-10 rounded-full bg-muted-burgundy text-antique-cream border border-aged-gold/60 flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition-transform"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="w-full h-80 overflow-hidden rounded-xs bg-espresso-brown">
              <JournalImage
                src={activeModal.media.src}
                alt={activeModal.media.alt}
                fallbackLabel={activeModal.title || activeModal.media.fallbackLabel}
                className="object-cover"
              />
            </div>

            <div className="pt-4 px-2 flex flex-col gap-1.5 text-right">
              {(activeModal.number || activeModal.date) && (
                <span
                  dir="ltr"
                  className="font-editorial text-editorial-eyebrow text-muted-burgundy tracking-[0.2em]"
                >
                  {[activeModal.number, activeModal.date].filter(Boolean).join(' · ')}
                </span>
              )}
              {activeModal.title && (
                <h3 className="font-handwritten text-headline-md text-espresso-brown">
                  {activeModal.title}
                </h3>
              )}
              {activeModal.note && (
                <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                  {activeModal.note}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
