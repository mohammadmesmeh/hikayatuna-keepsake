'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence } from 'motion/react';
import Lenis from 'lenis';
import { Loader2, Mic, Pause, Play } from 'lucide-react';
import { useAudioPlayer } from '@/features/audio/hooks/useAudioPlayer';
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

  const { couple, loveGate, passwordGate, romanticIntro, sections } = data;
  const audioConfig = sections.future.data.audio;

  const audioPlayer = useAudioPlayer({
    audioUrl: audioConfig.url,
    enabled: audioConfig.enabled,
    defaultDurationSeconds: audioConfig.durationSeconds ?? 0,
  });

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

  return (
    <div className="relative min-h-screen w-full bg-espresso-brown text-antique-cream overflow-x-clip">
      <div
        ref={progressBarRef}
        aria-hidden="true"
        style={{ transform: 'scaleX(0)', transformOrigin: 'right center' }}
        className="fixed top-0 inset-x-0 h-[2px] bg-gradient-to-l from-aged-gold via-gold-shimmer to-muted-burgundy z-50 pointer-events-none"
      />

      {/* Single shared <audio> element for personal voice message */}
      {audioPlayer.hasAudio && (
        <audio
          ref={audioPlayer.audioElRef}
          src={audioPlayer.audioUrl}
          preload="metadata"
          onLoadStart={audioPlayer.onLoadStart}
          onLoadedMetadata={audioPlayer.onLoadedMetadata}
          onCanPlay={audioPlayer.onCanPlay}
          onTimeUpdate={audioPlayer.onTimeUpdate}
          onEnded={audioPlayer.onEnded}
          onError={audioPlayer.onError}
        />
      )}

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
              audioPlayer.startFromInteraction();
              setStep('main');
              window.setTimeout(() => ScrollTrigger.refresh(), 120);
            }}
          />
        )}
      </AnimatePresence>

      {/* Subtle floating voice-note control when personal audio is configured */}
      {isMainVisible && audioPlayer.hasAudio && (
        <button
          type="button"
          onClick={audioPlayer.togglePlay}
          aria-label={audioPlayer.playing ? 'إيقاف الرسالة الصوتية' : 'تشغيل الرسالة الصوتية'}
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-aged-gold/45 bg-espresso-brown/85 backdrop-blur-md text-antique-cream shadow-lg cursor-pointer hover:border-aged-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aged-gold"
        >
          {audioPlayer.loading ? (
            <Loader2 className="w-4 h-4 text-aged-gold animate-spin" aria-hidden="true" />
          ) : audioPlayer.playing ? (
            <Pause className="w-4 h-4 text-aged-gold" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 text-aged-gold" aria-hidden="true" />
          )}
          <Mic className="w-3.5 h-3.5 text-aged-gold/80" aria-hidden="true" />
        </button>
      )}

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

          {/* 08 · Future Note & Personal Voice Message */}
          {sections.future.enabled && (
            <FutureOutro
              id={sections.future.id}
              couple={couple}
              data={sections.future.data}
              audioPlayer={audioPlayer}
              onBackToTop={handleBackToTop}
            />
          )}
        </main>
      )}
    </div>
  );
}
