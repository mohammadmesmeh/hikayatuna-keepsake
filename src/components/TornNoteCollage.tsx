import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COUPLE_CONFIG, IMAGES } from '../data/journalData';
import { JournalImage } from './JournalImage';

gsap.registerPlugin(ScrollTrigger);

export function TornNoteCollage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const noteCardRef = useRef<HTMLDivElement | null>(null);
  const polaroidRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Background B&W photo subtle zoom + vertical parallax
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

      // Torn notebook rises & settles in 3D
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

      // Taped Polaroid floats at a higher parallax speed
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
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="scene-torn-note"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center py-20 px-5 perspective-1200"
    >
      {/* Full-bleed B&W Romantic Backdrop */}
      <div ref={bgRef} className="absolute inset-0 pointer-events-none will-change-transform">
        <JournalImage
          src={IMAGES.candlelitLetterDesk}
          alt="خلفية ذكريات"
          className="w-full h-full object-cover grayscale contrast-125 brightness-[0.42]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-espresso-brown/65 via-transparent to-espresso-brown/75" />
      </div>

      {/* Layered Collage Stage */}
      <div className="relative z-20 w-full max-w-md flex flex-col items-center preserve-3d">
        {/* Taped Color Polaroid overlapping top of torn notebook */}
        <div
          ref={polaroidRef}
          className="preserve-3d relative z-30 -mb-10 w-56 sm:w-64 bg-[#FAF6ED] p-2.5 pb-6 rounded-[2px] shadow-[0_26px_60px_rgba(0,0,0,0.62)]"
        >
          {/* Burgundy Washi Tape Strip */}
          <div
            aria-hidden="true"
            className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-24 h-7 bg-muted-burgundy/90 shadow-md -rotate-2 border-x border-aged-gold/20"
            style={{
              clipPath: 'polygon(2% 0%, 98% 2%, 100% 96%, 0% 100%)',
            }}
          />

          <div className="w-full h-52 sm:h-60 overflow-hidden bg-espresso-brown">
            <JournalImage
              src={IMAGES.roseBookLetter}
              alt="لحظة دافئة"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Torn Spiral Notebook Card */}
        <div
          ref={noteCardRef}
          className="preserve-3d notebook-paper relative z-20 w-full rounded-r-md pt-14 pb-8 px-8 ps-14 shadow-[0_28px_70px_rgba(0,0,0,0.58)] text-right"
        >
          {/* Torn Spiral Left/Right Perforations (visual torn notebook edge on right for RTL) */}
          <div
            aria-hidden="true"
            className="absolute -right-2.5 inset-y-3 flex flex-col justify-between pointer-events-none"
          >
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center">
                <span className="w-4 h-3 rounded-l-full bg-espresso-brown/90 shadow-inner" />
              </div>
            ))}
          </div>

          <blockquote className="font-handwritten text-2xl sm:text-[26px] leading-[36px] text-[#8B1E2B] text-pretty">
            {COUPLE_CONFIG.tornQuoteText}
          </blockquote>

          <p className="mt-4 font-editorial italic text-lg text-muted-burgundy/85">
            — {COUPLE_CONFIG.tornQuoteAuthor}
          </p>
        </div>
      </div>
    </section>
  );
}
