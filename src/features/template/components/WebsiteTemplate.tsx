'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence } from 'motion/react';
import Lenis from 'lenis';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/motion';
import { LoveGate } from '../sections/LoveGate';
import { PasswordGate } from '../sections/PasswordGate';
import { RomanticIntroScreen } from '../sections/RomanticIntroScreen';
import { OpeningTunnel } from '../sections/OpeningTunnel';
import { BeginningCounter } from '../sections/BeginningCounter';
import { FirstMonthScrapbook } from '../sections/FirstMonthScrapbook';
import { MemoriesGalleryVertical } from '../sections/MemoriesGalleryVertical';
import { TornNoteCollage } from '../sections/TornNoteCollage';
import { Envelope3D } from '../sections/Envelope3D';
import { BurgundyPhotoStrip } from '../sections/BurgundyPhotoStrip';
import { FutureOutro } from '../sections/FutureOutro';
import type { WebsiteTemplateData } from '../types/template.types';

const GoldenDustCanvas = dynamic(
  () => import('@/components/ui/GoldenDustCanvas').then((mod) => mod.GoldenDustCanvas),
  { ssr: false },
);

const ClickLoveBurst = dynamic(
  () => import('@/components/ui/ClickLoveBurst').then((mod) => mod.ClickLoveBurst),
  { ssr: false },
);

type VisitorStep = 'love-question' | 'password' | 'intro' | 'main';

interface WebsiteTemplateProps {
  data: WebsiteTemplateData;
}

export function WebsiteTemplate({ data }: WebsiteTemplateProps) {
  const [step, setStep] = useState<VisitorStep>('love-question');
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const isMainVisible = step === 'main';

  useEffect(() => {
    if (!isMainVisible) return;

    if (prefersReducedMotion()) return;

    let mounted = true;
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

    const refreshTimer = window.setTimeout(() => {
      if (mounted) ScrollTrigger.refresh();
    }, 250);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (mounted) ScrollTrigger.refresh();
      });
    }

    return () => {
      mounted = false;
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isMainVisible]);

  const handleBackToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.6 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const { couple, loveGate, passwordGate, romanticIntro, sections } = data;

  return (
    <div className="relative min-h-screen w-full bg-espresso-brown text-antique-cream overflow-x-clip">
      <div
        ref={progressBarRef}
        aria-hidden="true"
        style={{ transform: 'scaleX(0)', transformOrigin: 'right center' }}
        className="fixed top-0 inset-x-0 h-[2px] bg-gradient-to-l from-aged-gold via-[#E6C792] to-muted-burgundy z-50 pointer-events-none"
      />

      <GoldenDustCanvas />
      <div aria-hidden="true" className="art-grain fixed inset-0 pointer-events-none z-[2]" />
      <ClickLoveBurst />

      <AnimatePresence mode="wait">
        {step === 'love-question' && (
          <LoveGate
            key="step-love-question"
            couple={couple}
            data={loveGate}
            onAccept={() => setStep('password')}
          />
        )}

        {step === 'password' && (
          <PasswordGate
            key="step-password"
            couple={couple}
            data={passwordGate}
            onUnlock={() => setStep('intro')}
          />
        )}

        {step === 'intro' && (
          <RomanticIntroScreen
            key="step-intro"
            couple={couple}
            data={romanticIntro}
            onContinue={() => {
              setStep('main');
              window.setTimeout(() => ScrollTrigger.refresh(), 120);
            }}
          />
        )}
      </AnimatePresence>

      {isMainVisible && (
        <main className="relative z-10 w-full">
          {/* 01 · Z-Axis Depth Tunnel */}
          {sections.opening.enabled && (
            <OpeningTunnel
              id={sections.opening.id}
              couple={couple}
              data={sections.opening.data}
            />
          )}

          {/* 02 · Prominent Relationship Counter near the top */}
          {sections.counter.enabled && (
            <BeginningCounter
              id={sections.counter.id}
              couple={couple}
              data={sections.counter.data}
            />
          )}

          {/* 03 · Editorial "Our First Month" B&W Polaroid + Red Ink */}
          {sections.firstMonth.enabled && (
            <FirstMonthScrapbook
              id={sections.firstMonth.id}
              couple={couple}
              data={sections.firstMonth.data}
            />
          )}

          {/* 04 · Vertical Alternating Editorial Memories Gallery */}
          {sections.memories.enabled && (
            <MemoriesGalleryVertical
              id={sections.memories.id}
              data={sections.memories.data}
            />
          )}

          {/* 05 · B&W Backdrop + Torn Spiral Notebook + Taped Polaroid */}
          {sections.tornNote.enabled && (
            <TornNoteCollage
              id={sections.tornNote.id}
              data={sections.tornNote.data}
            />
          )}

          {/* 06 · 3D Wax-Seal Envelope + Ruled Notebook Letter */}
          {sections.envelope.enabled && (
            <Envelope3D
              id={sections.envelope.id}
              couple={couple}
              data={sections.envelope.data}
            />
          )}

          {/* 07 · Deep Burgundy Editorial + Tilted 3D Photo-Booth Strip */}
          {sections.photoStrip.enabled && (
            <BurgundyPhotoStrip
              id={sections.photoStrip.id}
              couple={couple}
              data={sections.photoStrip.data}
            />
          )}

          {/* 08 · Future Note & Audio */}
          {sections.future.enabled && (
            <FutureOutro
              id={sections.future.id}
              couple={couple}
              data={sections.future.data}
              onBackToTop={handleBackToTop}
            />
          )}
        </main>
      )}
    </div>
  );
}
