'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence } from 'motion/react';
import Lenis from 'lenis';
import { Loader2, Lock, Mic, Pause, Play } from 'lucide-react';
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
import type { PublicGateData, WebsiteTemplateData } from '../types/template.types';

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
  publicGateData: PublicGateData;
  initialWebsiteData: WebsiteTemplateData | null;
  initialAuthenticated: boolean;
}

export function WebsiteTemplate({
  publicGateData,
  initialWebsiteData,
  initialAuthenticated,
}: WebsiteTemplateProps) {
  const [websiteData, setWebsiteData] = useState<WebsiteTemplateData | null>(initialWebsiteData);
  const [step, setStep] = useState<VisitorStep>(
    initialAuthenticated && initialWebsiteData ? 'main' : 'love-question',
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const audioConfig = websiteData?.sections.future.data.audio;
  const audioPlayer = useAudioPlayer({
    audioUrl: audioConfig?.url ?? '',
    enabled: audioConfig?.enabled ?? false,
    defaultDurationSeconds: audioConfig?.durationSeconds ?? 0,
  });

  const isMainVisible = step === 'main' && websiteData !== null;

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

  const handlePasswordUnlock = useCallback(async () => {
    const response = await fetch('/api/website-content', {
      method: 'GET',
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Failed to load protected keepsake content');
    }

    const loadedData = (await response.json()) as WebsiteTemplateData;
    setWebsiteData(loadedData);
    setStep('intro');
  }, []);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      audioPlayer.stop();
      await fetch('/api/logout', { method: 'POST' });
    } finally {
      setWebsiteData(null);
      setStep('love-question');
      setIsLoggingOut(false);
    }
  }, [audioPlayer, isLoggingOut]);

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

      {/* Single shared <audio> element for personal voice message (loaded only after auth) */}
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
            couple={publicGateData.coupleNames}
            data={publicGateData.loveGate}
            onAccept={() => setStep('password')}
          />
        )}

        {step === 'password' && (
          <PasswordGate
            key="step-password"
            couple={publicGateData.coupleNames}
            data={publicGateData.passwordGate}
            onUnlock={handlePasswordUnlock}
          />
        )}

        {step === 'intro' && websiteData && (
          <RomanticIntroScreen
            key="step-intro"
            couple={websiteData.couple}
            data={websiteData.romanticIntro}
            onContinue={() => {
              audioPlayer.startFromInteraction();
              setStep('main');
              window.setTimeout(() => ScrollTrigger.refresh(), 120);
            }}
          />
        )}
      </AnimatePresence>

      {/* Subtle floating voice-note control */}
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

      {/* Subtle lock / logout control */}
      {isMainVisible && (
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          aria-label="قفل الموقع وتسجيل الخروج"
          title="تسجيل الخروج"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-aged-gold/35 bg-espresso-brown/80 backdrop-blur-md text-aged-gold/90 font-label text-xs shadow-lg cursor-pointer hover:border-aged-gold hover:text-antique-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aged-gold disabled:opacity-60"
        >
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>قفل</span>
        </button>
      )}

      {isMainVisible && websiteData && (
        <main className="relative z-10 w-full">
          {websiteData.sections.opening.enabled && (
            <OpeningTunnel
              id={websiteData.sections.opening.id}
              couple={websiteData.couple}
              data={websiteData.sections.opening.data}
            />
          )}

          {websiteData.sections.counter.enabled && (
            <BeginningCounter
              id={websiteData.sections.counter.id}
              couple={websiteData.couple}
              data={websiteData.sections.counter.data}
            />
          )}

          {websiteData.sections.firstMonth.enabled && (
            <FirstMonthScrapbook
              id={websiteData.sections.firstMonth.id}
              couple={websiteData.couple}
              data={websiteData.sections.firstMonth.data}
            />
          )}

          {websiteData.sections.memories.enabled && (
            <MemoriesGalleryVertical
              id={websiteData.sections.memories.id}
              data={websiteData.sections.memories.data}
            />
          )}

          {websiteData.sections.tornNote.enabled && (
            <TornNoteCollage
              id={websiteData.sections.tornNote.id}
              data={websiteData.sections.tornNote.data}
            />
          )}

          {websiteData.sections.envelope.enabled && (
            <Envelope3D
              id={websiteData.sections.envelope.id}
              couple={websiteData.couple}
              data={websiteData.sections.envelope.data}
            />
          )}

          {websiteData.sections.photoStrip.enabled && (
            <BurgundyPhotoStrip
              id={websiteData.sections.photoStrip.id}
              couple={websiteData.couple}
              data={websiteData.sections.photoStrip.data}
            />
          )}

          {websiteData.sections.future.enabled && (
            <FutureOutro
              id={websiteData.sections.future.id}
              couple={websiteData.couple}
              data={websiteData.sections.future.data}
              audioPlayer={audioPlayer}
              onBackToTop={handleBackToTop}
            />
          )}
        </main>
      )}
    </div>
  );
}
