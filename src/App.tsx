import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GoldenDustCanvas } from './components/GoldenDustCanvas';
import { ClickLoveBurst } from './components/ClickLoveBurst';
import { LoveGate } from './components/LoveGate';
import { OpeningTunnel } from './components/OpeningTunnel';
import { FirstMonthScrapbook } from './components/FirstMonthScrapbook';
import { MemoriesGallery3D } from './components/MemoriesGallery3D';
import { TornNoteCollage } from './components/TornNoteCollage';
import { Envelope3D } from './components/Envelope3D';
import { BurgundyPhotoStrip } from './components/BurgundyPhotoStrip';
import { BeginningCounter } from './components/BeginningCounter';
import { FutureOutro } from './components/FutureOutro';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasEntered) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Subtle 2px gold hairline progress across the entire art journey
    if (progressBarRef.current) {
      gsap.to(progressBarRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    }

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [hasEntered]);

  const handleBackToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.6 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-espresso-brown text-antique-cream overflow-x-clip">
      {/* Delicate 2px top gold thread */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        style={{ transform: 'scaleX(0)', transformOrigin: 'right center' }}
        className="fixed top-0 inset-x-0 h-[2px] bg-gradient-to-l from-aged-gold via-[#E6C792] to-muted-burgundy z-50 pointer-events-none"
      />

      {/* Sparkling red hearts strictly in the background + organic grain */}
      <GoldenDustCanvas />
      <div aria-hidden="true" className="art-grain fixed inset-0 pointer-events-none z-[2]" />
      <ClickLoveBurst />

      <AnimatePresence>
        {!hasEntered && (
          <LoveGate
            onAccept={() => {
              setHasEntered(true);
              window.setTimeout(() => ScrollTrigger.refresh(), 120);
            }}
          />
        )}
      </AnimatePresence>

      {hasEntered && (
        <main className="relative z-10 w-full">
          {/* 01 · Z-Axis Depth Tunnel */}
          <OpeningTunnel />

          {/* 02 · Editorial "Our First Month" B&W Polaroid + Red Ink */}
          <FirstMonthScrapbook />

          {/* 03 · X-Axis Horizontal Gallery + 3D Flipping Polaroids */}
          <MemoriesGallery3D />

          {/* 04 · B&W Backdrop + Torn Spiral Notebook + Taped Polaroid */}
          <TornNoteCollage />

          {/* 05 · 3D Wax-Seal Envelope + Ruled Notebook Letter */}
          <Envelope3D />

          {/* 06 · Deep Burgundy Editorial + Tilted 3D Photo-Booth Strip */}
          <BurgundyPhotoStrip />

          {/* 07 · Full-Screen Live "Our Beginning" Counter */}
          <BeginningCounter />

          {/* 08 · Future Note & Audio */}
          <FutureOutro onBackToTop={handleBackToTop} />
        </main>
      )}
    </div>
  );
}
