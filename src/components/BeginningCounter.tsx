import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { COUPLE_CONFIG } from '../data/journalData';

gsap.registerPlugin(ScrollTrigger);

interface TimeElapsed {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getElapsed(startIso: string): TimeElapsed {
  const start = new Date(startIso).getTime();
  const diff = Math.max(0, Date.now() - (Number.isNaN(start) ? Date.now() : start));

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

export function BeginningCounter() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const footerRef = useRef<HTMLDivElement | null>(null);

  const [elapsed, setElapsed] = useState<TimeElapsed>(() =>
    getElapsed(COUPLE_CONFIG.storyStartDate),
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsed(getElapsed(COUPLE_CONFIG.storyStartDate));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(sealRef.current, {
        scale: 0.6,
        y: -20,
        opacity: 0,
        duration: 0.8,
        ease: 'back.out(1.6)',
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from(cardsRef.current, {
        y: 36,
        rotateX: -22,
        scale: 0.9,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      });

      gsap.from(footerRef.current, {
        y: 20,
        opacity: 0,
        duration: 0.8,
        delay: 0.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 68%',
          toggleActions: 'play none none reverse',
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const units = [
    { label: 'DAYS', value: elapsed.days },
    { label: 'HOURS', value: elapsed.hours },
    { label: 'MINS', value: elapsed.minutes },
    { label: 'SECS', value: elapsed.seconds },
  ];

  return (
    <section
      id="scene-counter"
      ref={sectionRef}
      className="relative min-h-screen w-full py-20 px-5 bg-warm-parchment/95 text-espresso-brown overflow-hidden perspective-1200 flex flex-col items-center justify-center"
    >
      {/* Soft warm radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(246,240,228,0.95)_0%,rgba(229,218,197,0.75)_70%,rgba(216,201,175,0.85)_100%)] pointer-events-none" />

      {/* Animated Floating Hearts in the background */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        {[
          { pos: 'top-16 left-[12%]', size: 'w-4 h-4', color: 'text-muted-burgundy/30 fill-muted-burgundy/20', dx: 14, dy: -22, rot: 14, dur: 6.5, delay: 0 },
          { pos: 'top-28 right-[15%]', size: 'w-3.5 h-3.5', color: 'text-dusty-terracotta/35 fill-dusty-terracotta/25', dx: -16, dy: -18, rot: -16, dur: 7.5, delay: 0.8 },
          { pos: 'bottom-20 left-[18%]', size: 'w-5 h-5', color: 'text-muted-burgundy/30 fill-muted-burgundy/20', dx: 18, dy: -26, rot: 12, dur: 8.2, delay: 1.4 },
          { pos: 'bottom-14 right-[20%]', size: 'w-4 h-4', color: 'text-aged-gold/45 fill-aged-gold/30', dx: -12, dy: -20, rot: -12, dur: 6.8, delay: 0.4 },
          { pos: 'top-[45%] left-[8%]', size: 'w-6 h-6', color: 'text-muted-burgundy/20 fill-muted-burgundy/15', dx: 12, dy: -28, rot: 18, dur: 9.0, delay: 1.9 },
          { pos: 'top-[52%] right-[9%]', size: 'w-5 h-5', color: 'text-dusty-terracotta/25 fill-dusty-terracotta/15', dx: -14, dy: -24, rot: -15, dur: 8.6, delay: 1.1 },
          { pos: 'top-20 left-[42%]', size: 'w-3 h-3', color: 'text-muted-burgundy/25 fill-muted-burgundy/20', dx: 10, dy: -16, rot: 10, dur: 5.8, delay: 0.6 },
        ].map((h, i) => (
          <motion.div
            key={i}
            animate={{
              x: [0, h.dx, -h.dx * 0.5, 0],
              y: [0, h.dy, h.dy * 0.35, 0],
              rotate: [-6, h.rot, -8, -6],
              scale: [1, 1.18, 0.94, 1],
              opacity: [0.6, 1, 0.7, 0.6],
            }}
            transition={{
              duration: h.dur,
              delay: h.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`absolute ${h.pos}`}
          >
            <Heart className={`${h.size} ${h.color}`} />
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center gap-8 text-center preserve-3d">
        {/* Heart Wax Seal + Title */}
        <div ref={sealRef} className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#8A3540] via-muted-burgundy to-[#47181E] border-2 border-aged-gold/75 shadow-[0_10px_25px_rgba(92,36,43,0.35)] flex items-center justify-center">
            <Heart className="w-6 h-6 text-antique-cream fill-antique-cream/25" aria-hidden="true" />
          </div>
          <h2 className="font-display text-4xl sm:text-5xl text-muted-burgundy">
            {COUPLE_CONFIG.counterTitle}
          </h2>
        </div>

        {/* 4 Live Counter Cards */}
        <div
          dir="ltr"
          className="grid grid-cols-4 gap-2.5 sm:gap-4 w-full max-w-lg preserve-3d"
        >
          {units.map((unit, idx) => (
            <div
              key={unit.label}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              className="rounded-2xl bg-antique-cream border border-light-outline-variant/80 shadow-[0_14px_34px_rgba(30,20,16,0.1)] py-4 sm:py-5 px-2 flex flex-col items-center justify-center gap-1"
            >
              <span className="font-editorial italic text-3xl sm:text-4xl font-semibold text-muted-burgundy tabular-nums leading-none">
                {unit.value}
              </span>
              <span className="font-editorial text-[11px] sm:text-xs tracking-[0.2em] text-light-outline uppercase">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        {/* Date & Poetic Line */}
        <div ref={footerRef} className="flex flex-col items-center gap-2">
          <span
            dir="ltr"
            className="font-editorial italic text-lg sm:text-xl text-light-on-surface-variant"
          >
            {COUPLE_CONFIG.storyStartLabel}
          </span>
          <p className="font-handwritten text-xl sm:text-2xl text-muted-burgundy text-pretty">
            {COUPLE_CONFIG.counterSubtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
