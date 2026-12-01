import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Heart } from 'lucide-react';
import { COUPLE_CONFIG } from '../data/journalData';

gsap.registerPlugin(ScrollTrigger);

export function Envelope3D() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLButtonElement | null>(null);
  const letterRef = useRef<HTMLElement | null>(null);
  const envelopeShellRef = useRef<HTMLDivElement | null>(null);
  const [isOpened, setIsOpened] = useState(false);

  // Subtle 3D entrance when scrolling into the section
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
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
    }, section);

    return () => ctx.revert();
  }, []);

  const handleOpen = () => {
    if (isOpened) return;
    setIsOpened(true);

    const tl = gsap.timeline();
    tl.to(sealRef.current, {
      scale: 1.35,
      opacity: 0,
      duration: 0.28,
      ease: 'power2.out',
    })
      .to(
        flapRef.current,
        {
          rotateX: 175,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        0.1,
      )
      .set(flapRef.current, { zIndex: 5 }, 0.35)
      .to(
        envelopeShellRef.current,
        {
          y: 120,
          scale: 0.94,
          opacity: 0.35,
          duration: 0.6,
          ease: 'power2.inOut',
        },
        0.28,
      )
      .fromTo(
        letterRef.current,
        {
          y: 110,
          scale: 0.85,
          opacity: 0,
          rotateZ: -2,
        },
        {
          y: -16,
          scale: 1,
          opacity: 1,
          rotateZ: 0,
          duration: 0.7,
          ease: 'power3.out',
        },
        0.32,
      );
  };

  const handleClose = () => {
    if (!isOpened) return;
    setIsOpened(false);

    const tl = gsap.timeline();
    tl.to(letterRef.current, {
      y: 110,
      scale: 0.85,
      opacity: 0,
      duration: 0.45,
      ease: 'power2.in',
    })
      .to(
        envelopeShellRef.current,
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out',
        },
        0.15,
      )
      .set(flapRef.current, { zIndex: 25 }, 0.3)
      .to(
        flapRef.current,
        {
          rotateX: 0,
          duration: 0.5,
          ease: 'power2.inOut',
        },
        0.25,
      )
      .to(
        sealRef.current,
        {
          scale: 1,
          opacity: 1,
          duration: 0.35,
          ease: 'back.out(1.7)',
        },
        0.55,
      );
  };

  return (
    <section
      id="scene-letter"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between py-14 px-5"
    >
      {/* Candlelit Radial Glow (semi-transparent so background hearts stay behind) */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(163,93,75,0.18)_0%,rgba(92,36,43,0.14)_38%,rgba(30,20,16,0.62)_80%)] pointer-events-none" />

      {/* Title */}
      <header className="relative z-30 text-center flex flex-col items-center gap-1.5">
        <span
          dir="ltr"
          className="font-editorial text-editorial-eyebrow uppercase text-aged-gold tracking-[0.24em]"
        >
          CHAPTER 02 · {COUPLE_CONFIG.letterEyebrow}
        </span>
        <h2 className="font-display text-headline-lg-mobile sm:text-4xl text-antique-cream text-balance">
          {COUPLE_CONFIG.letterTitle}
        </h2>
        <p className="font-handwritten text-handwritten-md text-warm-parchment/80">
          {COUPLE_CONFIG.letterSubtitle}
        </p>
      </header>

      {/* Larger 3D Envelope & Notebook Paper Stage */}
      <main
        ref={stageRef}
        className="relative z-20 flex-1 flex items-center justify-center py-8 perspective-1200"
      >
        <div className="relative w-full max-w-md sm:max-w-lg flex items-center justify-center preserve-3d min-h-[380px]">
          {/* Envelope Shell */}
          <div
            ref={envelopeShellRef}
            className="relative w-full h-72 sm:h-80 preserve-3d"
          >
            {/* Envelope Back */}
            <div className="absolute inset-0 rounded-xl bg-[#241712] border border-aged-gold/40 shadow-[0_36px_90px_rgba(0,0,0,0.78)]" />

            {/* Envelope Front Pocket (SVG folded triangles) */}
            <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden rounded-xl">
              <svg viewBox="0 0 400 260" preserveAspectRatio="none" className="w-full h-full">
                <polygon
                  points="0,0 205,145 0,260"
                  fill="#322119"
                  stroke="rgba(180,150,100,0.22)"
                  strokeWidth="1"
                />
                <polygon
                  points="400,0 195,145 400,260"
                  fill="#2D1D16"
                  stroke="rgba(180,150,100,0.22)"
                  strokeWidth="1"
                />
                <polygon
                  points="0,260 200,122 400,260"
                  fill="#3B271E"
                  stroke="rgba(180,150,100,0.34)"
                  strokeWidth="1.2"
                />
              </svg>

              <div className="absolute bottom-5 inset-x-0 text-center">
                <p className="font-handwritten text-xl text-antique-cream/90">
                  من {COUPLE_CONFIG.groomNameAr}، بكل الحب
                </p>
              </div>
            </div>

            {/* 3D Triangular Top Flap */}
            <div
              ref={flapRef}
              style={{ transformOrigin: 'top center' }}
              className="absolute top-0 inset-x-0 h-[56%] z-25 preserve-3d pointer-events-none"
            >
              <svg
                viewBox="0 0 400 150"
                preserveAspectRatio="none"
                className="w-full h-full drop-shadow-xl"
              >
                <polygon
                  points="0,0 400,0 200,145"
                  fill="#422C22"
                  stroke="rgba(180,150,100,0.45)"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Centered Crimson Wax Seal right in the middle of the envelope */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
              <button
                type="button"
                ref={sealRef}
                onClick={handleOpen}
                aria-label="اضغطي على الختم لفتح الرسالة"
                className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8E303B] via-muted-burgundy to-[#3E151A] border-2 border-aged-gold/80 shadow-[0_10px_28px_rgba(0,0,0,0.65)] flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aged-gold"
              >
                <Heart className="w-7 h-7 text-aged-gold fill-aged-gold/25" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Ruled Notebook Paper Letter (exact 32px baseline grid) */}
          <article
            ref={letterRef}
            className={`notebook-paper absolute z-20 w-[94%] max-w-md rounded-md text-espresso-brown pt-[32px] pb-[32px] ps-16 pe-6 border border-light-outline-variant shadow-[0_30px_80px_rgba(0,0,0,0.72)] flex flex-col opacity-0 ${
              isOpened ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {/* Notebook Binder Holes on the right edge (RTL) */}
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
                THE LOVE JOURNAL
              </span>
              <button
                type="button"
                onClick={handleClose}
                className="font-label text-label-sm text-muted-burgundy underline underline-offset-4 cursor-pointer hover:opacity-80"
              >
                طي الورقة
              </button>
            </div>

            <h3 className="font-handwritten text-2xl leading-[32px] h-[32px] text-muted-burgundy">
              {COUPLE_CONFIG.letterGreeting}
            </h3>

            <div className="font-body text-[17px] leading-[32px] text-espresso-brown text-pretty">
              {COUPLE_CONFIG.letterParagraphs.map((p, i) => (
                <p key={i} className="leading-[32px]">
                  {p}
                </p>
              ))}
            </div>

            <div className="pt-[32px] flex items-center justify-between h-[64px] leading-[32px]">
              <span className="font-handwritten text-lg leading-[32px] text-espresso-brown">
                بحبك دايمًا، {COUPLE_CONFIG.groomNameAr}
              </span>
              <span dir="ltr" className="font-editorial text-2xl leading-[32px] italic text-muted-burgundy">
                {COUPLE_CONFIG.groomNameEn}
              </span>
            </div>
          </article>
        </div>
      </main>

      {/* Hint */}
      <footer className="relative z-30 text-center">
        <span className="font-handwritten text-label-sm text-aged-gold/85">
          {isOpened
            ? 'كمّلي سكرول لتقليب صفحات دفتر حكايتنا'
            : 'اضغطي على الختم في النص لفتح الرسالة'}
        </span>
      </footer>
    </section>
  );
}
