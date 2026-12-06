'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { JournalImage } from '@/components/ui/JournalImage';
import type { CoupleProfile, PhotoStripSectionData } from '../types/template.types';

gsap.registerPlugin(ScrollTrigger);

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

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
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
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-muted-burgundy/92 text-antique-cream flex items-center justify-center py-16 px-6 perspective-1600"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_45%,rgba(122,45,54,0.45)_0%,rgba(92,36,43,0.92)_60%,rgba(48,16,20,0.96)_100%)] pointer-events-none" />

      <div className="relative z-20 max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 items-center preserve-3d">
        <div
          ref={textColRef}
          className="flex flex-col items-center md:items-start text-center md:text-right gap-6 order-2 md:order-1"
        >
          <div dir="ltr" className="flex flex-col items-center md:items-start leading-none">
            <h2 className="font-editorial-display text-5xl sm:text-6xl font-medium tracking-tight text-antique-cream">
              {couple.groomNameEn}
            </h2>
            <span className="font-script text-4xl sm:text-5xl text-aged-gold my-1">&amp;</span>
            <h2 className="font-editorial-display text-5xl sm:text-6xl font-medium tracking-tight text-antique-cream">
              {couple.brideNameEn}
            </h2>
          </div>

          <p className="font-typewriter text-sm sm:text-base text-warm-parchment/90 leading-relaxed max-w-xs text-pretty">
            {data.quote}
          </p>

          <div className="pt-2 flex items-center gap-3">
            <span className="w-10 h-px bg-aged-gold/60" />
            <span className="font-handwritten text-xl text-aged-gold">
              {couple.groomNameAr} &amp; {couple.brideNameAr}
            </span>
          </div>
        </div>

        <div className="flex justify-center order-1 md:order-2 preserve-3d">
          <div
            ref={stripRef}
            className="preserve-3d w-60 sm:w-64 bg-[#F6F0E4] p-3 sm:p-3.5 rounded-[2px] shadow-[0_36px_90px_rgba(15,5,8,0.65)] flex flex-col gap-3"
          >
            <div className="w-full h-48 sm:h-52 overflow-hidden bg-espresso-brown">
              <JournalImage
                src={data.topFrame.src}
                alt={data.topFrame.alt}
                className="object-cover grayscale contrast-115"
              />
            </div>
            <div className="w-full h-48 sm:h-52 overflow-hidden bg-espresso-brown">
              <JournalImage
                src={data.bottomFrame.src}
                alt={data.bottomFrame.alt}
                className="object-cover grayscale contrast-115"
              />
            </div>
            <div
              dir="ltr"
              className="pt-1 flex items-center justify-between text-[11px] font-typewriter text-muted-burgundy/80"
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
