'use client';

import { useEffect, useRef } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { JournalImage } from '@/components/ui/JournalImage';
import { useDaysTogether } from '@/features/dates/hooks/useDaysTogether';
import { createScrollScene, gsap } from '@/lib/motion';
import type { CoupleProfile, OpeningSectionData } from '../types/template.types';

interface OpeningTunnelProps {
  id: string;
  couple: CoupleProfile;
  data: OpeningSectionData;
}

export function OpeningTunnel({ id, couple, data }: OpeningTunnelProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const heroTextRef = useRef<HTMLDivElement | null>(null);
  const frameLeftRef = useRef<HTMLDivElement | null>(null);
  const frameRightRef = useRef<HTMLDivElement | null>(null);
  const frameCenterRef = useRef<HTMLDivElement | null>(null);

  const daysTogether = useDaysTogether(couple.storyStartDate);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    return createScrollScene(section, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=135%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        frameLeftRef.current,
        { z: 0, x: 0, y: 0, rotationZ: -8, rotationY: 0, opacity: 1 },
        {
          z: 520,
          x: -160,
          y: -80,
          rotationZ: -18,
          rotationY: 22,
          opacity: 0,
          ease: 'power2.inOut',
        },
        0,
      )
        .fromTo(
          frameRightRef.current,
          { z: 0, x: 0, y: 0, rotationZ: 8, rotationY: 0, opacity: 1 },
          {
            z: 540,
            x: 160,
            y: 70,
            rotationZ: 18,
            rotationY: -22,
            opacity: 0,
            ease: 'power2.inOut',
          },
          0.04,
        )
        .fromTo(
          frameCenterRef.current,
          { z: 0, y: 0, scale: 1, opacity: 1 },
          {
            z: 680,
            y: -40,
            scale: 1.35,
            opacity: 0,
            ease: 'power2.inOut',
          },
          0.08,
        )
        .fromTo(
          heroTextRef.current,
          { z: 0, scale: 1, opacity: 1 },
          {
            z: 360,
            scale: 1.24,
            opacity: 0,
            ease: 'power2.in',
          },
          0.12,
        );
    });
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(92,36,43,0.24)_0%,rgba(30,20,16,0.58)_68%,rgba(20,13,10,0.75)_100%)] pointer-events-none" />

      <div
        ref={stageRef}
        className="relative w-full max-w-5xl mx-auto h-screen flex flex-col items-center justify-center px-6 perspective-1200 preserve-3d"
      >
        <div className="absolute top-7 inset-x-6 flex items-center justify-between z-20">
          <span
            dir="ltr"
            className="font-editorial text-editorial-eyebrow uppercase text-aged-gold/90 tracking-[0.22em]"
          >
            {data.eyebrow}
          </span>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-aged-gold/30 bg-espresso-brown/75 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-aged-gold" aria-hidden="true" />
            <span className="font-handwritten text-label-sm text-antique-cream tabular-nums">
              {daysTogether} يوم سوا
            </span>
          </div>
        </div>

        <div
          ref={frameLeftRef}
          aria-hidden="true"
          className="preserve-3d absolute left-4 sm:left-16 top-24 sm:top-20 w-40 sm:w-52 bg-warm-parchment p-2 pb-7 rounded-sm shadow-[0_28px_60px_rgba(0,0,0,0.65)] -rotate-12 opacity-65 pointer-events-none"
        >
          <div className="w-full h-44 sm:h-56 overflow-hidden rounded-xs">
            <JournalImage
              src={data.leftFrame.src}
              alt={data.leftFrame.alt}
              className="object-cover"
              decorative
              priority
            />
          </div>
        </div>

        <div
          ref={frameRightRef}
          aria-hidden="true"
          className="preserve-3d absolute right-4 sm:right-16 bottom-24 sm:bottom-20 w-40 sm:w-52 bg-warm-parchment p-2 pb-7 rounded-sm shadow-[0_28px_60px_rgba(0,0,0,0.65)] rotate-10 opacity-65 pointer-events-none"
        >
          <div className="w-full h-44 sm:h-56 overflow-hidden rounded-xs">
            <JournalImage
              src={data.rightFrame.src}
              alt={data.rightFrame.alt}
              className="object-cover"
              decorative
            />
          </div>
        </div>

        <div
          ref={frameCenterRef}
          aria-hidden="true"
          className="preserve-3d absolute w-52 sm:w-64 bg-warm-parchment p-2 pb-8 rounded-sm shadow-[0_32px_80px_rgba(0,0,0,0.75)] -rotate-3 opacity-35 pointer-events-none"
        >
          <div className="w-full h-60 sm:h-72 overflow-hidden rounded-xs">
            <JournalImage
              src={data.centerFrame.src}
              alt={data.centerFrame.alt}
              className="object-cover"
              decorative
            />
          </div>
        </div>

        <div
          ref={heroTextRef}
          className="preserve-3d relative z-10 max-w-md text-center flex flex-col items-center gap-5 px-4"
        >
          <div className="flex flex-col items-center gap-2">
            <span
              dir="ltr"
              className="font-editorial text-editorial-serif italic text-aged-gold tracking-wide"
            >
              {couple.groomNameEn} &amp; {couple.brideNameEn}
            </span>
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-aged-gold/70 to-transparent" />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl leading-tight text-antique-cream text-balance drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)]">
            {data.title}
          </h1>

          <p className="font-body text-body-lg text-warm-parchment/90 text-pretty max-w-prose leading-relaxed">
            {data.subtitle}
          </p>
        </div>

        <div className="absolute bottom-8 inset-x-0 flex flex-col items-center gap-2 z-20 pointer-events-none">
          <span className="font-handwritten text-label-sm text-aged-gold/90">
            {data.scrollCue}
          </span>
          <ChevronDown className="w-5 h-5 text-aged-gold animate-float-slow" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
