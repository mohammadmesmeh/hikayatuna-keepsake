'use client';

import { useEffect, useRef } from 'react';
import { JournalImage } from '@/components/ui/JournalImage';
import { createScrollScene, gsap } from '@/lib/motion';
import type { TornNoteSectionData } from '../types/template.types';

interface TornNoteCollageProps {
  id: string;
  data: TornNoteSectionData;
}

export function TornNoteCollage({ id, data }: TornNoteCollageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const noteCardRef = useRef<HTMLDivElement | null>(null);
  const polaroidRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return createScrollScene(section, () => {
      gsap.fromTo(
        bgRef.current,
        { scale: 1.16, y: -35 },
        {
          scale: 1.0,
          y: 35,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        },
      );

      gsap.fromTo(
        noteCardRef.current,
        { y: 65, rotateX: 14, opacity: 0.7 },
        {
          y: 0,
          rotateX: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            end: 'center center',
            scrub: 1,
          },
        },
      );

      gsap.fromTo(
        polaroidRef.current,
        { y: 95, rotateZ: -7, scale: 0.92 },
        {
          y: -12,
          rotateZ: -2.5,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            end: 'center 42%',
            scrub: 1,
          },
        },
      );
    });
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-espresso-brown flex items-center justify-center py-20 px-5 sm:px-8 perspective-1200"
    >
      {/* Atmospheric Romantic Backdrop */}
      <div ref={bgRef} className="absolute inset-0 pointer-events-none will-change-transform">
        <JournalImage
          src={data.backdropPhoto.src}
          alt={data.backdropPhoto.alt}
          sizes="100vw"
          decorative
          className="object-cover grayscale contrast-125 brightness-[0.38]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(92,36,43,0.28)_0%,rgba(30,20,16,0.78)_68%,rgba(20,13,10,0.92)_100%)]" />
      </div>

      {/* Layered Keepsake Collage */}
      <div className="relative z-20 w-full max-w-md sm:max-w-lg flex flex-col items-center preserve-3d">
        {/* Taped Color Polaroid overlapping top of torn notebook */}
        <div
          ref={polaroidRef}
          className="preserve-3d relative z-30 -mb-12 w-56 sm:w-64 bg-polaroid-paper p-2.5 pb-4 rounded-[3px] border border-light-outline-variant/75 shadow-[0_28px_65px_rgba(20,13,10,0.68)]"
        >
          {/* Burgundy Washi Tape Strip */}
          <div
            aria-hidden="true"
            className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 w-24 h-7 bg-muted-burgundy/90 shadow-md -rotate-2 border-y border-aged-gold/30"
            style={{
              clipPath: 'polygon(2% 0%, 98% 2%, 100% 96%, 0% 100%)',
            }}
          />

          <div className="w-full h-52 sm:h-60 overflow-hidden bg-espresso-brown border border-light-outline-variant/50">
            <JournalImage
              src={data.tapedPhoto.src}
              alt={data.tapedPhoto.alt}
              fallbackLabel={data.tapedPhoto.fallbackLabel}
              variant="dark"
              className="object-cover"
            />
          </div>

          <div className="pt-2.5 px-1 flex items-center justify-between text-light-outline">
            <span className="font-handwritten text-sm text-muted-burgundy/85">تفاصيلنا</span>
            <span dir="ltr" className="font-editorial text-[11px] tracking-[0.2em] uppercase">
              KEEPSAKE
            </span>
          </div>
        </div>

        {/* Torn Spiral Notebook Card */}
        <div
          ref={noteCardRef}
          className="preserve-3d notebook-paper relative z-20 w-full rounded-l-md rounded-r-xs pt-16 pb-9 ps-16 sm:ps-20 pe-7 sm:pe-10 border border-light-outline-variant/70 shadow-[0_32px_80px_rgba(20,13,10,0.65)] text-right"
        >
          {/* Delicate Spiral Notebook Perforations (RTL right edge) */}
          <div
            aria-hidden="true"
            className="absolute right-3 inset-y-5 flex flex-col justify-between pointer-events-none"
          >
            {Array.from({ length: 9 }).map((_, i) => (
              <span
                key={i}
                className="w-3 h-3 rounded-full bg-espresso-brown/85 border border-light-outline-variant/60 shadow-inner"
              />
            ))}
          </div>

          <blockquote className="font-handwritten text-2xl sm:text-[26px] leading-[32px] text-crimson-ink text-pretty">
            {data.quote}
          </blockquote>

          <div className="mt-4 pt-1 flex items-center justify-between">
            <p className="font-editorial italic text-lg leading-[32px] text-muted-burgundy/90">
              — {data.author}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
