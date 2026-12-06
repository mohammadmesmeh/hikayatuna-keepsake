'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Music, Pause, Play, RotateCcw } from 'lucide-react';
import { useAudioPlayer } from '@/features/audio/hooks/useAudioPlayer';
import type { CoupleProfile, FutureSectionData } from '../types/template.types';

gsap.registerPlugin(ScrollTrigger);

interface FutureOutroProps {
  id: string;
  couple: CoupleProfile;
  data: FutureSectionData;
  onBackToTop: () => void;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins < 10 ? `0${mins}` : mins}:${secs < 10 ? `0${secs}` : secs}`;
}

export function FutureOutro({ id, couple, data, onBackToTop }: FutureOutroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const {
    playing,
    seconds,
    duration,
    progressPercent,
    hasRealAudio,
    audioElRef,
    setDuration,
    setSeconds,
    setPlaying,
    togglePlay,
  } = useAudioPlayer({
    audioUrl: data.audio.url,
    defaultDurationSeconds: data.audio.durationSeconds,
  });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from([headerRef.current, cardRef.current, playerRef.current], {
        y: 44,
        opacity: 0,
        rotateX: 10,
        duration: 0.9,
        stagger: 0.14,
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

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between py-16 px-5 perspective-1200"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-espresso-brown/55 via-muted-burgundy/20 to-[#140d0a]/70 pointer-events-none" />

      {hasRealAudio && (
        <audio
          ref={audioElRef}
          src={data.audio.url}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(Math.round(d));
          }}
          onTimeUpdate={(e) => setSeconds(Math.floor(e.currentTarget.currentTime))}
          onEnded={() => {
            setPlaying(false);
            setSeconds(0);
          }}
        />
      )}

      <div className="relative z-10 max-w-md mx-auto w-full flex-1 flex flex-col justify-center gap-8 preserve-3d">
        <header ref={headerRef} className="text-center flex flex-col items-center gap-1.5">
          <span
            dir="ltr"
            className="font-editorial text-editorial-eyebrow uppercase text-aged-gold tracking-[0.24em]"
          >
            CHAPTER 04 · {data.eyebrow}
          </span>
          <h2 className="font-display text-display-lg-mobile sm:text-4xl text-antique-cream text-balance">
            {data.title}
          </h2>
        </header>

        <article
          ref={cardRef}
          className="paper-lines rounded-lg bg-warm-parchment text-espresso-brown p-6 border border-aged-gold/55 shadow-[0_28px_70px_rgba(0,0,0,0.65)] flex flex-col gap-4"
        >
          <p className="font-handwritten text-headline-md text-muted-burgundy">{data.greeting}</p>
          <p className="font-body text-body-md text-espresso-brown text-pretty leading-relaxed">
            {data.message}
          </p>
          <p className="font-handwritten text-handwritten-md text-espresso-brown">{data.quote}</p>
          <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
            <span className="font-handwritten text-label-lg text-muted-burgundy">
              {couple.groomNameAr}
            </span>
            <span dir="ltr" className="font-editorial text-2xl italic text-espresso-brown">
              {couple.groomNameEn}
            </span>
          </div>
        </article>

        <div
          ref={playerRef}
          className="rounded-xl bg-warm-chocolate/90 p-4 border border-aged-gold/40 flex flex-col gap-3 shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'إيقاف الصوت' : 'تشغيل الصوت'}
              className="inline-flex items-center gap-3 text-antique-cream font-label text-label-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aged-gold rounded-full"
            >
              <span className="w-11 h-11 rounded-full bg-aged-gold text-on-aged-gold flex items-center justify-center shadow-md transition-transform duration-150 active:scale-95 shrink-0">
                {playing ? (
                  <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="w-5 h-5 fill-current ms-0.5" aria-hidden="true" />
                )}
              </span>
              <span className="flex items-center gap-1.5 text-right">
                <Music className="w-4 h-4 text-aged-gold shrink-0" aria-hidden="true" />
                <span>{data.audio.label}</span>
              </span>
            </button>
            <span dir="ltr" className="font-editorial text-body-sm text-aged-gold tabular-nums">
              {formatTime(seconds)} / {formatTime(duration)}
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={seconds}
            aria-valuemin={0}
            aria-valuemax={duration}
            aria-label="تقدم الصوت"
            className="w-full h-1.5 bg-espresso-brown rounded-full overflow-hidden"
          >
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full bg-aged-gold rounded-full transition-all duration-300"
            />
          </div>
        </div>

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex items-center justify-center gap-2 min-h-12 px-8 py-3 rounded-full border border-aged-gold/50 bg-espresso-brown/80 text-aged-gold font-label text-label-lg cursor-pointer transition-all duration-200 hover:bg-aged-gold hover:text-on-aged-gold active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aged-gold"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{data.replayLabel}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
