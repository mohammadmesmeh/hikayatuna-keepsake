'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { prefersReducedMotion } from '@/lib/motion';

interface LoveTap {
  id: number;
  x: number;
  y: number;
  tilt: number;
  driftX: number;
}

export function ClickLoveBurst() {
  const [taps, setTaps] = useState<LoveTap[]>([]);
  const nextIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const handlePointerDown = (e: PointerEvent) => {
      const id = nextIdRef.current++;
      const tilt = (Math.random() - 0.5) * 24;
      const driftX = (Math.random() - 0.5) * 28;

      setTaps((prev) => [...prev.slice(-14), { id, x: e.clientX, y: e.clientY, tilt, driftX }]);

      const timer = window.setTimeout(() => {
        setTaps((prev) => prev.filter((item) => item.id !== id));
        timersRef.current = timersRef.current.filter((pending) => pending !== timer);
      }, 1150);
      timersRef.current.push(timer);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[60] overflow-hidden select-none"
    >
      <AnimatePresence>
        {taps.map((tap) => (
          <motion.span
            key={tap.id}
            initial={{
              opacity: 0,
              scale: 0.65,
              x: tap.x,
              y: tap.y,
              rotate: tap.tilt,
            }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.65, 1.12, 1, 0.92],
              x: tap.x + tap.driftX,
              y: tap.y - 68,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              left: 0,
              top: 0,
              translateX: '-50%',
              translateY: '-50%',
            }}
            className="font-handwritten text-2xl sm:text-3xl text-love-burst drop-shadow-[0_4px_14px_rgba(225,45,72,0.55)] whitespace-nowrap"
          >
            بحبك ♥
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
