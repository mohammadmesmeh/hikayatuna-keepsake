import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COUPLE_CONFIG, IMAGES } from '../data/journalData';
import { JournalImage } from './JournalImage';

gsap.registerPlugin(ScrollTrigger);

export function FirstMonthScrapbook() {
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

      // Scrubbed 3D Polaroid rise & tilt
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

      // Crimson handwritten ink floating at higher Z-parallax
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
      id="scene-first-month"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-warm-parchment/95 text-espresso-brown flex flex-col items-center justify-between py-14 px-6 perspective-1200"
    >
      {/* Subtle Paper Grain & Warm Edge Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(246,240,228,0.85)_0%,rgba(229,218,197,0.9)_100%)] pointer-events-none" />

      {/* Top Editorial Stamp ("OUR first MONTH") */}
      <header ref={stampRef} dir="ltr" className="relative z-20 flex flex-col items-center select-none">
        <span className="font-editorial-display text-xs tracking-[0.28em] text-espresso-brown/80 uppercase">
          {COUPLE_CONFIG.firstMonthStampTop}
        </span>
        <span className="font-script text-5xl sm:text-6xl text-muted-burgundy -my-2 -rotate-6">
          {COUPLE_CONFIG.firstMonthStampScript}
        </span>
        <span className="font-editorial-display text-xl sm:text-2xl tracking-[0.18em] text-espresso-brown font-medium uppercase">
          {COUPLE_CONFIG.firstMonthStampBottom}
        </span>
      </header>

      {/* Center B&W Polaroid + Overlapping Red Script */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center py-6 max-w-md w-full preserve-3d">
        <div className="relative flex flex-col items-center preserve-3d">
          {/* Overlapping Red Ink Script on the physical left */}
          <div
            ref={scriptRef}
            dir="ltr"
            className="relative z-30 mr-auto -ml-6 sm:-ml-12 -mb-6 sm:-mb-8 pointer-events-none select-none"
          >
            <span className="font-script text-5xl sm:text-6xl text-[#8B1E2B] drop-shadow-[0_2px_6px_rgba(246,240,228,0.9)]">
              {COUPLE_CONFIG.firstMonthScriptOverlay}
            </span>
          </div>

          {/* Crisp B&W Polaroid */}
          <div
            ref={polaroidRef}
            className="preserve-3d w-64 sm:w-72 bg-[#FAF6ED] p-3 pb-12 rounded-[2px] border border-light-outline-variant/60 shadow-[0_28px_65px_rgba(30,20,16,0.22)]"
          >
            <div className="w-full h-72 sm:h-80 overflow-hidden bg-espresso-brown">
              <JournalImage
                src={IMAGES.sunsetWindowCurtain}
                alt="ذكرى بدايتنا"
                className="w-full h-full object-cover grayscale contrast-115"
              />
            </div>

            <div dir="ltr" className="pt-3 px-1 flex items-center justify-between">
              <span className="font-script text-2xl text-[#8B1E2B]">
                {COUPLE_CONFIG.firstMonthDate}
              </span>
              <span className="font-editorial text-xs tracking-[0.2em] text-light-outline uppercase">
                MEMO · 01
              </span>
            </div>
          </div>

          {/* Tucked Handwritten Note */}
          <p
            ref={noteRef}
            className="mt-6 max-w-xs sm:max-w-sm self-end text-right font-handwritten text-xl sm:text-2xl text-espresso-brown/90 leading-relaxed text-pretty"
          >
            {COUPLE_CONFIG.firstMonthNote}
          </p>
        </div>
      </main>

      <footer className="relative z-20">
        <span dir="ltr" className="font-editorial text-xs tracking-[0.26em] text-light-outline uppercase">
          {COUPLE_CONFIG.groomNameEn} &amp; {COUPLE_CONFIG.brideNameEn}
        </span>
      </footer>
    </section>
  );
}
