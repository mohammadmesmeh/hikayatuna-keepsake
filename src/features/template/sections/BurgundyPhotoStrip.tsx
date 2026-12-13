'use client';

import { useEffect, useRef } from 'react';
import { JournalImage } from '@/components/ui/JournalImage';
import { createScrollScene, gsap } from '@/lib/motion';
import type { CoupleProfile, PhotoStripSectionData } from '../types/template.types';

interface BurgundyPhotoStripProps {
  id: string;
  couple: CoupleProfile;
  data: PhotoStripSectionData;
}

export function BurgundyPhotoStrip({ id, couple, data }: BurgundyPhotoStripProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const textColRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return createScrollScene(section, () => {
      gsap.from(textColRef.current, {
        y: 36,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.fromTo(
        stripRef.current,
        {
          y: 85,
          rotateY: 22,
          rotateZ: 7,
          scale: 0.92,
        },
        {
          y: -25,
          rotateY: -6,
          rotateZ: 2.5,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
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
      className="relative min-h-screen w-full overflow-hidden bg-muted-burgundy text-antique-cream flex items-center justify-center py-16 sm:py-20 px-6 perspective-1600"
    >
      {/* Velvet Burgundy & Espresso Depth Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_45%,rgba(142,48,59,0.42)_0%,rgba(92,36,43,0.92)_58%,rgba(30,20,16,0.96)_100%)] pointer-events-none" />

      <div className="relative z-20 max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center preserve-3d">
        {/* Editorial Names & Quote */}
        <div
          ref={textColRef}
          className="flex flex-col items-center md:items-start text-center md:text-right gap-6 order-2 md:order-1"
        >
          <div dir="ltr" className="flex flex-col items-center md:items-start leading-none">
            <h2 className="font-editorial-display text-5xl sm:text-6xl lg:text-[68px] font-medium tracking-tight text-antique-cream drop-shadow-[0_6px_22px_rgba(20,13,10,0.45)]">
              {couple.groomNameEn}
            </h2>
            <span className="font-script text-4xl sm:text-5xl text-aged-gold my-1.5">&amp;</span>
            <h2 className="font-editorial-display text-5xl sm:text-6xl lg:text-[68px] font-medium tracking-tight text-antique-cream drop-shadow-[0_6px_22px_rgba(20,13,10,0.45)]">
              {couple.brideNameEn}
            </h2>
          </div>

          <div className="w-16 h-px bg-aged-gold/55" aria-hidden="true" />

          <p className="font-body text-body-lg sm:text-xl text-warm-parchment/95 leading-relaxed max-w-sm text-pretty">
            {data.quote}
          </p>

          <div className="pt-1 flex items-center gap-3">
            <span className="w-10 h-px bg-aged-gold/60" aria-hidden="true" />
            <span className="font-handwritten text-xl text-aged-gold">
              {couple.groomNameAr} &amp; {couple.brideNameAr}
            </span>
          </div>
        </div>

        {/* Tilted Vintage Photo-Booth Strip */}
        <div className="flex justify-center order-1 md:order-2 preserve-3d">
          <div
            ref={stripRef}
            className="preserve-3d w-64 sm:w-72 bg-antique-cream p-3.5 sm:p-4 rounded-[3px] border border-light-outline-variant/80 shadow-[0_36px_90px_rgba(20,13,10,0.72)] flex flex-col gap-3.5"
          >
            <div className="relative w-full h-52 sm:h-56 overflow-hidden bg-espresso-brown border border-light-outline-variant/60">
              <JournalImage
                src={data.topFrame.src}
                alt={data.topFrame.alt}
                fallbackLabel={data.topFrame.fallbackLabel}
                variant="dark"
                className="object-cover grayscale contrast-115"
              />
              <span
                dir="ltr"
                className="absolute bottom-2 left-2.5 font-typewriter text-[10px] tracking-[0.2em] text-aged-gold/85 bg-espresso-brown/75 px-1.5 py-0.5 rounded-xs"
              >
                01
              </span>
            </div>

            <div className="relative w-full h-52 sm:h-56 overflow-hidden bg-espresso-brown border border-light-outline-variant/60">
              <JournalImage
                src={data.bottomFrame.src}
                alt={data.bottomFrame.alt}
                fallbackLabel={data.bottomFrame.fallbackLabel}
                variant="dark"
                className="object-cover grayscale contrast-115"
              />
              <span
                dir="ltr"
                className="absolute bottom-2 left-2.5 font-typewriter text-[10px] tracking-[0.2em] text-aged-gold/85 bg-espresso-brown/75 px-1.5 py-0.5 rounded-xs"
              >
                02
              </span>
            </div>

            <div
              dir="ltr"
              className="pt-2 border-t border-light-outline-variant/60 flex items-center justify-between text-[11px] font-typewriter text-muted-burgundy/85 tracking-[0.18em]"
            >
              <span>{data.frameTag}</span>
              <span>{data.footerTag}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
