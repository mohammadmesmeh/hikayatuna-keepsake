import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X, ZoomIn } from 'lucide-react';
import { MEMORIES, type MemoryItem } from '../data/journalData';
import { JournalImage } from './JournalImage';

gsap.registerPlugin(ScrollTrigger);

export function MemoriesGallery3D() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeModal, setActiveModal] = useState<MemoryItem | null>(null);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const updateCards3D = () => {
      const vw = window.innerWidth;
      const centerX = vw / 2;

      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        // Normalized distance from screen center (-1 = left edge, 0 = center, +1 = right edge)
        const norm = Math.max(-1.2, Math.min(1.2, (cardCenter - centerX) / (vw * 0.55)));
        const absNorm = Math.abs(norm);
        const baseTilt = idx % 2 === 0 ? -3 : 3;

        const rotateY = -norm * 34; // flips smoothly as it crosses center
        const rotateZ = baseTilt * (1 - absNorm * 0.4) + norm * 6;
        const scale = 1.03 - absNorm * 0.16;
        const opacity = Math.max(0.45, 1 - absNorm * 0.45);
        const translateZ = (1 - absNorm) * 40;

        gsap.set(card, {
          rotateY,
          rotateZ,
          scale,
          opacity,
          z: translateZ,
        });
      });
    };

    const ctx = gsap.context(() => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth);

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(1100, getScrollAmount() * 1.1)}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: updateCards3D,
          onRefresh: updateCards3D,
        },
      });

      // Set initial 3D state cleanly
      updateCards3D();
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section
        id="scene-memories"
        ref={sectionRef}
        className="relative min-h-screen w-full overflow-hidden bg-warm-chocolate/55 flex flex-col justify-between py-6 sm:py-8"
      >
        {/* Atmospheric Lighting */}
        <div className="absolute inset-0 bg-gradient-to-b from-espresso-brown/55 via-warm-chocolate/30 to-espresso-brown/60 pointer-events-none" />

        {/* Section Header */}
        <header className="relative z-20 text-center px-6 mb-6 sm:mb-8 flex flex-col items-center gap-1.5">
          <span
            dir="ltr"
            className="font-editorial text-editorial-eyebrow uppercase text-aged-gold tracking-[0.24em]"
          >
            CHAPTER 01 · OUR MEMORIES
          </span>
          <h2 className="font-display text-headline-lg-mobile sm:text-4xl text-antique-cream text-balance">
            ذكريات بتتقلب قدامك
          </h2>
          <p className="font-handwritten text-handwritten-md text-warm-parchment/80">
            كمّلي سكرول لتحت وشوفي الصور بتمرّ بالعرض... واضغطي على أي صورة لتكبيرها
          </p>
        </header>

        {/* Horizontal X-Axis 3D Track (LTR stage so x: -amount glides consistently) */}
        <div dir="ltr" className="relative z-10 flex-1 flex items-center overflow-visible">
          <div
            ref={trackRef}
            className="w-max flex items-center gap-8 sm:gap-12 px-[18vw] sm:px-[34vw] perspective-1600 preserve-3d will-change-transform"
          >
            {MEMORIES.map((memory, idx) => (
              <article
                key={memory.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                dir="rtl"
                onClick={() => setActiveModal(memory)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveModal(memory);
                  }
                }}
                aria-label={`${memory.title} — اضغطي لتكبير الذكرى`}
                className="preserve-3d shrink-0 w-64 sm:w-72 bg-warm-parchment p-2.5 pb-6 rounded-sm border border-light-outline-variant shadow-[0_28px_65px_rgba(10,5,3,0.65)] cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aged-gold"
              >
                <div className="relative w-full h-56 sm:h-64 overflow-hidden rounded-xs bg-espresso-brown">
                  <JournalImage
                    src={memory.src}
                    alt={memory.alt}
                    fallbackLabel={memory.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-espresso-brown/80 text-aged-gold flex items-center justify-center backdrop-blur-xs opacity-90 group-hover:opacity-100">
                    <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>

                <div className="pt-3 px-1 flex flex-col gap-1 text-right">
                  <div className="flex items-center justify-between">
                    <span
                      dir="ltr"
                      className="font-editorial text-editorial-eyebrow text-muted-burgundy tabular-nums"
                    >
                      {memory.number}
                    </span>
                    <span
                      dir="ltr"
                      className="font-editorial text-[11px] tracking-[0.18em] text-light-outline uppercase"
                    >
                      {memory.date}
                    </span>
                  </div>
                  <h3 className="font-handwritten text-headline-md text-espresso-brown">
                    {memory.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                    {memory.note}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Subtle Axis Hint */}
        <footer className="relative z-10 text-center px-6">
          <span
            dir="ltr"
            className="font-editorial text-xs tracking-[0.25em] text-aged-gold/75 uppercase"
          >
            ← Scroll Driven 3D Gallery →
          </span>
        </footer>
      </section>

      {/* Lightbox Modal */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeModal.title}
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 bg-espresso-brown/85 backdrop-blur-md flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm bg-warm-parchment text-espresso-brown p-3 pb-6 rounded-sm border border-aged-gold/60 shadow-[0_32px_90px_rgba(0,0,0,0.8)]"
          >
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="إغلاق الصورة"
              className="absolute -top-3 -left-3 w-10 h-10 rounded-full bg-muted-burgundy text-antique-cream border border-aged-gold/60 flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition-transform"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="w-full h-80 overflow-hidden rounded-xs bg-espresso-brown">
              <JournalImage
                src={activeModal.src}
                alt={activeModal.alt}
                fallbackLabel={activeModal.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="pt-4 px-2 flex flex-col gap-1.5 text-right">
              <span
                dir="ltr"
                className="font-editorial text-editorial-eyebrow text-muted-burgundy tracking-[0.2em]"
              >
                {activeModal.number} · {activeModal.date}
              </span>
              <h3 className="font-handwritten text-headline-md text-espresso-brown">
                {activeModal.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                {activeModal.note}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
