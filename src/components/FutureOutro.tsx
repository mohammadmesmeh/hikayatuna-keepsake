import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Music, Pause, Play, RotateCcw } from 'lucide-react';
import { COUPLE_CONFIG } from '../data/journalData';

gsap.registerPlugin(ScrollTrigger);

interface FutureOutroProps {
  onBackToTop: () => void;
}

const MELODY_NOTES = [
  261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63,
  293.66, 349.23, 440.0, 523.25, 493.88, 392.0, 329.63,
];

export function FutureOutro({ onBackToTop }: FutureOutroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [duration, setDuration] = useState<number>(COUPLE_CONFIG.voiceMessageDurationSeconds);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const noteIdxRef = useRef(0);

  const hasRealAudio = Boolean(COUPLE_CONFIG.voiceMessageUrl);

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

  const playSoftNote = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = MELODY_NOTES[noteIdxRef.current % MELODY_NOTES.length];
      noteIdxRef.current += 1;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    } catch {
      // Optional audio fallback
    }
  };

  useEffect(() => {
    if (hasRealAudio) {
      const el = audioElRef.current;
      if (!el) return;
      if (playing) {
        void el.play().catch(() => setPlaying(false));
      } else {
        el.pause();
      }
      return;
    }

    if (!playing) return;
    playSoftNote();
    const interval = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev >= duration) {
          setPlaying(false);
          return 0;
        }
        playSoftNote();
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [playing, hasRealAudio, duration]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins < 10 ? `0${mins}` : mins}:${secs < 10 ? `0${secs}` : secs}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, Math.round((seconds / duration) * 100)) : 0;

  return (
    <section
      id="scene-future"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between py-16 px-5 perspective-1200"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-espresso-brown/55 via-muted-burgundy/20 to-[#140d0a]/70 pointer-events-none" />

      {hasRealAudio && (
        <audio
          ref={audioElRef}
          src={COUPLE_CONFIG.voiceMessageUrl}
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
            CHAPTER 04 · {COUPLE_CONFIG.futureEyebrow}
          </span>
          <h2 className="font-display text-display-lg-mobile sm:text-4xl text-antique-cream text-balance">
            {COUPLE_CONFIG.futureTitle}
          </h2>
        </header>

        {/* Handwritten Note */}
        <article
          ref={cardRef}
          className="paper-lines rounded-lg bg-warm-parchment text-espresso-brown p-6 border border-aged-gold/55 shadow-[0_28px_70px_rgba(0,0,0,0.65)] flex flex-col gap-4"
        >
          <p className="font-handwritten text-headline-md text-muted-burgundy">
            {COUPLE_CONFIG.futureGreeting}
          </p>
          <p className="font-body text-body-md text-espresso-brown text-pretty leading-relaxed">
            {COUPLE_CONFIG.futureMessage}
          </p>
          <p className="font-handwritten text-handwritten-md text-espresso-brown">
            {COUPLE_CONFIG.futureQuote}
          </p>
          <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
            <span className="font-handwritten text-label-lg text-muted-burgundy">
              {COUPLE_CONFIG.groomNameAr}
            </span>
            <span dir="ltr" className="font-editorial text-2xl italic text-espresso-brown">
              {COUPLE_CONFIG.groomNameEn}
            </span>
          </div>
        </article>

        {/* Honest Audio / Melody Player */}
        <div
          ref={playerRef}
          className="rounded-xl bg-warm-chocolate/90 p-4 border border-aged-gold/40 flex flex-col gap-3 shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPlaying((prev) => !prev)}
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
                <span>{COUPLE_CONFIG.voiceMessageLabel}</span>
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

        {/* Back to Top */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex items-center justify-center gap-2 min-h-12 px-8 py-3 rounded-full border border-aged-gold/50 bg-espresso-brown/80 text-aged-gold font-label text-label-lg cursor-pointer transition-all duration-200 hover:bg-aged-gold hover:text-on-aged-gold active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aged-gold"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>ارجعي من بداية الحكاية</span>
          </button>
        </div>
      </div>
    </section>
  );
}
