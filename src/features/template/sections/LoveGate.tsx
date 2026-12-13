'use client';

import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import type { CoupleProfile, LoveGateData } from '../types/template.types';

interface LoveGateProps {
  couple: Pick<CoupleProfile, 'groomNameEn' | 'brideNameEn'>;
  data: LoveGateData;
  onAccept: () => void;
}

export function LoveGate({ couple, data, onAccept }: LoveGateProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [attempts, setAttempts] = useState(0);

  const dodgeNoButton = () => {
    setAttempts((prev) => prev + 1);
    if (prefersReducedMotion) return;

    const arena = arenaRef.current;
    const maxX = arena ? Math.min(135, Math.floor(arena.clientWidth * 0.34)) : 105;
    const minY = 54;
    const maxY = 105;

    const goUp = Math.random() > 0.45;
    let nextX = (Math.random() * 2 - 1) * maxX;
    let nextY = goUp
      ? -(minY + Math.random() * (maxY - minY))
      : minY + Math.random() * (maxY - minY);

    if (Math.hypot(nextX - noOffset.x, nextY - noOffset.y) < 70) {
      nextX = noOffset.x > 0 ? -maxX * 0.75 : maxX * 0.75;
      nextY = noOffset.y > 0 ? -maxY * 0.85 : maxY * 0.85;
    }

    setNoOffset({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const hintText =
    data.hints[Math.min(attempts, Math.max(0, data.hints.length - 1))] ?? '';
  const yesScale = prefersReducedMotion ? 1 : Math.min(1.14, 1 + attempts * 0.035);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.05, filter: 'blur(6px)' }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
      className="fixed inset-0 z-[70] bg-espresso-brown flex items-center justify-center p-6 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(92,36,43,0.42)_0%,rgba(30,20,16,0.92)_68%,#140d0a_100%)] pointer-events-none"
      />

      <div
        ref={arenaRef}
        className="relative z-10 w-full max-w-md rounded-2xl border border-aged-gold/35 bg-warm-chocolate/55 backdrop-blur-md p-8 sm:p-10 shadow-[0_32px_90px_rgba(0,0,0,0.75)] text-center flex flex-col items-center gap-6"
      >
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-wax-highlight via-muted-burgundy to-wax-shadow border-2 border-aged-gold/80 shadow-[0_10px_28px_rgba(0,0,0,0.6)] flex items-center justify-center">
          <Heart className="w-7 h-7 text-aged-gold fill-aged-gold/30" aria-hidden="true" />
        </div>

        <div className="flex flex-col items-center gap-4">
          <span
            dir="ltr"
            className="font-editorial text-editorial-eyebrow uppercase text-aged-gold tracking-[0.24em]"
          >
            {couple.groomNameEn} &amp; {couple.brideNameEn}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl leading-[1.4] text-antique-cream pt-1">
            {data.question}
          </h1>
          <p className="font-handwritten text-xl text-warm-parchment/85 min-h-[32px] leading-relaxed">
            {hintText}
          </p>
        </div>

        <div className="relative w-full min-h-[160px] flex items-center justify-center gap-6 pt-2">
          <motion.button
            type="button"
            animate={{ scale: yesScale }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            onClick={onAccept}
            className="relative z-20 inline-flex items-center justify-center gap-2 min-h-12 px-7 py-3 rounded-full bg-aged-gold text-on-aged-gold font-label text-lg font-bold shadow-[0_12px_30px_rgba(180,150,100,0.35)] cursor-pointer hover:brightness-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aged-gold"
          >
            <span>{data.acceptLabel}</span>
          </motion.button>

          <motion.button
            type="button"
            animate={{ x: noOffset.x, y: noOffset.y }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            onMouseEnter={dodgeNoButton}
            onPointerDown={(e) => {
              e.preventDefault();
              dodgeNoButton();
            }}
            onClick={(e) => {
              e.preventDefault();
              dodgeNoButton();
            }}
            className="relative z-10 inline-flex items-center justify-center min-h-12 px-7 py-3 rounded-full border border-aged-gold/45 bg-espresso-brown/85 text-warm-parchment font-label text-lg cursor-pointer select-none"
          >
            {data.declineLabel}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
