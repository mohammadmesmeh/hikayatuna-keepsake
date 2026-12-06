'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { JournalImage } from '@/components/ui/JournalImage';
import type { CoupleProfile, FirstMonthSectionData } from '../types/template.types';

gsap.registerPlugin(ScrollTrigger);

interface FirstMonthScrapbookProps {
  id: string;
  couple: CoupleProfile;
  data: FirstMonthSectionData;
}

export function FirstMonthScrapbook({ id, couple, data }: FirstMonthScrapbookProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stampRef = useRef<HTMLDivElement | null>(null);
  const polaroidRef = useRef<HTMLDivElement | null>(null);
  const scriptRef = useRef<HTMLDivElement | null>(null);
  const noteRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(stampRef.current, {
        y: -30,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.fromTo(
        polaroidRef.current,
        {
          y: 70,
          rotateX: 16,
          rotateY: -10,
          rotateZ: -4,
          scale: 0.9,
        },
        {
          y: -15,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 1.5,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'center center',
            scrub: 1,
          },
        },
      );

      gsap.fromTo(
        scriptRef.current,
        { x: -30, y: 30, rotate: -14, opacity: 0.3 },
        {
          x: 0,
          y: -12,
          rotate: -8,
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

      gsap.from(noteRef.current, {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 55%',
          toggleActions: 'play none none reverse',
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-warm-parchment/95 text-espresso-brown flex flex-col items-center justify-between py-14 px-6 perspective-1200"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(246,240,228,0.85)_0%,rgba(229,218,197,0.9)_100%)] pointer-events-none" />

      <header ref={stampRef} dir="ltr" className="relative z-20 flex flex-col items-center select-none">
        <span className="font-editorial-display text-xs tracking-[0.28em] text-espresso-brown/80 uppercase">
          {data.stampTop}
        </span>
        <span className="font-script text-5xl sm:text-6xl text-muted-burgundy -my-2 -rotate-6">
          {data.stampScript}
        </span>
        <span className="font-editorial-display text-xl sm:text-2xl tracking-[0.18em] text-espresso-brown font-medium uppercase">
          {data.stampBottom}
        </span>
      </header>

      <main className="relative z-20 flex-1 flex flex-col items-center justify-center py-6 max-w-md w-full preserve-3d">
        <div className="relative flex flex-col items-center preserve-3d">
          <div
            ref={scriptRef}
            dir="ltr"
            className="relative z-30 mr-auto -ml-6 sm:-ml-12 -mb-6 sm:-mb-8 pointer-events-none select-none"
          >
            <span className="font-script text-5xl sm:text-6xl text-[#8B1E2B] drop-shadow-[0_2px_6px_rgba(246,240,228,0.9)]">
              {data.scriptOverlay}
            </span>
          </div>

          <div
            ref={polaroidRef}
            className="preserve-3d w-64 sm:w-72 bg-[#FAF6ED] p-3 pb-12 rounded-[2px] border border-light-outline-variant/60 shadow-[0_28px_65px_rgba(30,20,16,0.22)]"
          >
            <div className="w-full h-72 sm:h-80 overflow-hidden bg-espresso-brown">
              <JournalImage
                src={data.photo.src}
                alt={data.photo.alt}
                className="object-cover grayscale contrast-115"
              />
            </div>

            <div dir="ltr" className="pt-3 px-1 flex items-center justify-between">
              <span className="font-script text-2xl text-[#8B1E2B]">{data.dateLabel}</span>
              <span className="font-editorial text-xs tracking-[0.2em] text-light-outline uppercase">
                {data.memoTag}
              </span>
            </div>
          </div>

          <p
            ref={noteRef}
            className="mt-6 max-w-xs sm:max-w-sm self-end text-right font-handwritten text-xl sm:text-2xl text-espresso-brown/90 leading-relaxed text-pretty"
          >
            {data.note}
          </p>
        </div>
      </main>

      <footer className="relative z-20">
        <span dir="ltr" className="font-editorial text-xs tracking-[0.26em] text-light-outline uppercase">
          {couple.groomNameEn} &amp; {couple.brideNameEn}
        </span>
      </footer>
    </section>
  );
}
