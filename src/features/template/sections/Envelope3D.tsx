'use client';

import { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import { createScrollScene, gsap, prefersReducedMotion } from '@/lib/motion';
import type { CoupleProfile, EnvelopeSectionData } from '../types/template.types';

interface Envelope3DProps {
  id: string;
  couple: CoupleProfile;
  data: EnvelopeSectionData;
}

export function Envelope3D({ id, couple, data }: Envelope3DProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLButtonElement | null>(null);
  const letterRef = useRef<HTMLElement | null>(null);
  const envelopeShellRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<ReturnType<typeof gsap.timeline> | null>(null);
  const [isOpened, setIsOpened] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return createScrollScene(section, () => {
      gsap.from(stageRef.current, {
        y: 45,
        scale: 0.94,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 72%',
          toggleActions: 'play none none reverse',
        },
      });
    });
  }, []);

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
    };
  }, []);

  const handleOpen = () => {
    if (isOpened) return;
    setIsOpened(true);

    timelineRef.current?.kill();

    if (prefersReducedMotion()) {
      gsap.set(sealRef.current, { opacity: 0, scale: 0.9 });
      gsap.set(flapRef.current, { rotateX: 176, zIndex: 5 });
      gsap.set(envelopeShellRef.current, { y: 110, rotateX: 0, rotateY: 0, opacity: 1 });
      gsap.set(letterRef.current, { y: -36, scale: 1, opacity: 1, rotateX: 0 });
      return;
    }

    const tl = gsap.timeline();
    timelineRef.current = tl;
    tl.to(sealRef.current, {
      scale: 1.28,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.out',
    })
      .to(
        envelopeShellRef.current,
        {
          rotateX: 4,
          rotateY: 0,
          duration: 0.45,
          ease: 'power2.out',
        },
        0,
      )
      .to(
        flapRef.current,
        {
          rotateX: 176,
          duration: 0.6,
          ease: 'power3.inOut',
        },
        0.08,
      )
      .set(flapRef.current, { zIndex: 5 }, 0.36)
      .to(
        envelopeShellRef.current,
        {
          y: 125,
          scale: 0.96,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
        },
        0.28,
      )
      .fromTo(
        letterRef.current,
        {
          y: 95,
          scale: 0.86,
          opacity: 0,
          rotateX: 14,
          rotateZ: -1.5,
        },
        {
          y: -44,
          scale: 1,
          opacity: 1,
          rotateX: 0,
          rotateZ: 0,
          duration: 0.78,
          ease: 'back.out(1.2)',
        },
        0.34,
      );
  };

  const handleClose = () => {
    if (!isOpened) return;
    setIsOpened(false);
    sealRef.current?.focus();

    timelineRef.current?.kill();

    if (prefersReducedMotion()) {
      gsap.set(letterRef.current, { y: 95, scale: 0.86, opacity: 0 });
      gsap.set(envelopeShellRef.current, { y: 0, scale: 1, opacity: 1, rotateX: 6, rotateY: -3 });
      gsap.set(flapRef.current, { rotateX: 0, zIndex: 25 });
      gsap.set(sealRef.current, { scale: 1, opacity: 1 });
      return;
    }

    const tl = gsap.timeline();
    timelineRef.current = tl;
    tl.to(letterRef.current, {
      y: 95,
      scale: 0.86,
      opacity: 0,
      rotateX: 12,
      duration: 0.48,
      ease: 'power2.in',
    })
      .to(
        envelopeShellRef.current,
        {
          y: 0,
          scale: 1,
          opacity: 1,
          rotateX: 6,
          rotateY: -3,
          duration: 0.55,
          ease: 'power3.out',
        },
        0.16,
      )
      .set(flapRef.current, { zIndex: 25 }, 0.32)
      .to(
        flapRef.current,
        {
          rotateX: 0,
          duration: 0.52,
          ease: 'power2.inOut',
        },
        0.26,
      )
      .to(
        sealRef.current,
        {
          scale: 1,
          opacity: 1,
          duration: 0.38,
          ease: 'back.out(1.7)',
        },
        0.56,
      );
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between py-14 px-5"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(163,93,75,0.18)_0%,rgba(92,36,43,0.14)_38%,rgba(30,20,16,0.62)_80%)] pointer-events-none" />

      <header className="relative z-30 text-center flex flex-col items-center gap-1.5">
        <span
          dir="ltr"
          className="font-editorial text-editorial-eyebrow uppercase text-aged-gold tracking-[0.24em]"
        >
          CHAPTER 02 · {data.eyebrow}
        </span>
        <h2 className="font-display text-headline-lg-mobile sm:text-4xl text-antique-cream text-balance">
          {data.title}
        </h2>
        <p className="font-handwritten text-handwritten-md text-warm-parchment/80">
          {data.subtitle}
        </p>
      </header>

      <main
        ref={stageRef}
        style={{ perspective: '1400px' }}
        className="relative z-20 flex-1 flex items-center justify-center py-12"
      >
        <div className="relative w-full max-w-md sm:max-w-lg flex items-center justify-center preserve-3d min-h-[440px]">
          <div
            ref={envelopeShellRef}
            style={{ transform: 'rotateX(6deg) rotateY(-3deg)', transformStyle: 'preserve-3d' }}
            className="relative w-full h-72 sm:h-80 preserve-3d transition-shadow duration-500"
          >
            {/* Ambient 3D floor shadow beneath the envelope */}
            <div
              aria-hidden="true"
              className="absolute -bottom-7 inset-x-6 h-10 rounded-full bg-black/75 blur-2xl pointer-events-none"
            />

            {/* 3D thickness rim (bottom/side bevel) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-y-[6px] rounded-xl bg-[#160e0b] border border-aged-gold/25 shadow-[0_32px_70px_rgba(0,0,0,0.88)]"
            />

            {/* Envelope back & burgundy inner pocket lining */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#4B2027] via-[#341815] to-[#241712] border border-aged-gold/50 shadow-[inset_0_1px_0_rgba(245,235,220,0.16),inset_0_-12px_28px_rgba(0,0,0,0.55)]" />

            {/* Inner gold-foil hairline frame */}
            <div
              aria-hidden="true"
              className="absolute inset-[6px] rounded-lg border border-aged-gold/20 pointer-events-none z-[12]"
            />

            <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden rounded-xl">
              <svg viewBox="0 0 400 260" preserveAspectRatio="none" className="w-full h-full">
                <defs>
                  <linearGradient id="envLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B271F" />
                    <stop offset="100%" stopColor="#261812" />
                  </linearGradient>
                  <linearGradient id="envRight" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#35231B" />
                    <stop offset="100%" stopColor="#221510" />
                  </linearGradient>
                  <linearGradient id="envBottom" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#2B1C16" />
                    <stop offset="100%" stopColor="#462F24" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 205,145 0,260"
                  fill="url(#envLeft)"
                  stroke="rgba(212,175,112,0.28)"
                  strokeWidth="1.2"
                />
                <polygon
                  points="400,0 195,145 400,260"
                  fill="url(#envRight)"
                  stroke="rgba(212,175,112,0.28)"
                  strokeWidth="1.2"
                />
                <polygon
                  points="0,260 200,120 400,260"
                  fill="url(#envBottom)"
                  stroke="rgba(212,175,112,0.42)"
                  strokeWidth="1.4"
                />
              </svg>

              <div className="absolute bottom-5 inset-x-0 text-center">
                <p className="font-handwritten text-xl text-antique-cream/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
                  من {couple.groomNameAr}، {data.sealFromLabel}
                </p>
              </div>
            </div>

            <div
              ref={flapRef}
              style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
              className="absolute top-0 inset-x-0 h-[56%] z-25 preserve-3d pointer-events-none"
            >
              <svg
                viewBox="0 0 400 150"
                preserveAspectRatio="none"
                className="w-full h-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]"
              >
                <defs>
                  <linearGradient id="envFlap" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#4E3429" />
                    <stop offset="100%" stopColor="#35231B" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 400,0 200,145"
                  fill="url(#envFlap)"
                  stroke="rgba(212,175,112,0.55)"
                  strokeWidth="1.6"
                />
              </svg>
            </div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
              <button
                type="button"
                ref={sealRef}
                onClick={handleOpen}
                aria-label={data.closedHint}
                className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8E303B] via-muted-burgundy to-[#3E151A] border-2 border-aged-gold/80 shadow-[0_10px_28px_rgba(0,0,0,0.65)] flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aged-gold"
              >
                <Heart className="w-7 h-7 text-aged-gold fill-aged-gold/25" aria-hidden="true" />
              </button>
            </div>
          </div>

          <article
            ref={letterRef}
            className={`notebook-paper absolute z-20 w-[94%] max-w-md rounded-md text-espresso-brown pt-[32px] pb-[32px] ps-16 pe-6 border border-light-outline-variant shadow-[0_30px_80px_rgba(0,0,0,0.72)] flex flex-col opacity-0 ${
              isOpened ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div
              aria-hidden="true"
              className="absolute right-3.5 inset-y-6 flex flex-col justify-between pointer-events-none"
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <span
                  key={i}
                  className="w-3 h-3 rounded-full bg-espresso-brown/85 border border-light-outline-variant/60 shadow-inner"
                />
              ))}
            </div>

            <div className="flex items-center justify-between h-[32px] leading-[32px]">
              <span dir="ltr" className="font-editorial text-editorial-eyebrow text-muted-burgundy">
                {data.journalLabel}
              </span>
              <button
                type="button"
                onClick={handleClose}
                tabIndex={isOpened ? 0 : -1}
                className="font-label text-label-sm text-muted-burgundy underline underline-offset-4 cursor-pointer hover:opacity-80"
              >
                {data.foldButtonLabel}
              </button>
            </div>

            <h3 className="font-handwritten text-2xl leading-[32px] h-[32px] text-muted-burgundy">
              {data.greeting}
            </h3>

            <div className="font-body text-[17px] leading-[32px] text-espresso-brown text-pretty">
              {data.paragraphs.map((p, i) => (
                <p key={i} className="leading-[32px]">
                  {p}
                </p>
              ))}
            </div>

            <div className="pt-[32px] flex items-center justify-between h-[64px] leading-[32px]">
              <span className="font-handwritten text-lg leading-[32px] text-espresso-brown">
                {data.closingPrefix} {couple.groomNameAr}
              </span>
              <span
                dir="ltr"
                className="font-editorial text-2xl leading-[32px] italic text-muted-burgundy"
              >
                {couple.groomNameEn}
              </span>
            </div>
          </article>
        </div>
      </main>

      <footer className="relative z-30 text-center">
        <span className="font-handwritten text-label-sm text-aged-gold/85">
          {isOpened ? data.openedHint : data.closedHint}
        </span>
      </footer>
    </section>
  );
}
