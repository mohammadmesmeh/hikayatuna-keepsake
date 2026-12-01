import { useEffect, useRef } from 'react';

type MotionKind = 'rise' | 'sway' | 'orbit';

interface HeartParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  rot: number;
  vRot: number;
  sparkleSpeed: number;
  motion: MotionKind;
  ampX: number;
  ampY: number;
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  alpha: number,
  twinkle: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  const s = size * (0.92 + twinkle * 0.14);

  // Soft ruby glow
  ctx.shadowColor = `rgba(225, 45, 72, ${alpha * 0.7})`;
  ctx.shadowBlur = size > 15 ? 16 + twinkle * 8 : 8 + twinkle * 6;

  ctx.beginPath();
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(-s * 0.5, -s * 0.25, -s * 1.15, s * 0.25, 0, s * 1.05);
  ctx.bezierCurveTo(s * 1.15, s * 0.25, s * 0.5, -s * 0.25, 0, s * 0.3);
  ctx.closePath();

  const grad = ctx.createLinearGradient(-s, -s * 0.3, s, s);
  grad.addColorStop(0, `rgba(255, 118, 138, ${alpha})`);
  grad.addColorStop(0.5, `rgba(218, 36, 66, ${alpha})`);
  grad.addColorStop(1, `rgba(145, 22, 44, ${alpha})`);

  ctx.fillStyle = grad;
  ctx.fill();

  // Gentle sparkle glint at peak twinkle
  if (twinkle > 0.7) {
    const glintAlpha = ((twinkle - 0.7) / 0.3) * alpha;
    ctx.shadowBlur = 0;
    ctx.fillStyle = `rgba(255, 245, 242, ${glintAlpha})`;
    ctx.beginPath();
    ctx.arc(-s * 0.25, s * 0.14, Math.max(0.8, s * 0.11), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function GoldenDustCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(36, Math.max(18, Math.floor((width * height) / 38000)));
    const motions: MotionKind[] = ['rise', 'sway', 'orbit'];

    const hearts: HeartParticle[] = Array.from({ length: count }, (_, idx) => {
      // Mix of small, medium, and occasional larger soft bokeh hearts
      const tier = idx % 7 === 0 ? 'large' : idx % 3 === 0 ? 'medium' : 'small';
      const size =
        tier === 'large'
          ? 16 + Math.random() * 8
          : tier === 'medium'
            ? 9 + Math.random() * 5
            : 4.5 + Math.random() * 3.5;

      const x = Math.random() * width;
      const y = Math.random() * height;

      return {
        x,
        y,
        baseX: x,
        baseY: y,
        size,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.07 - Math.random() * 0.14, // slower upward drift
        alpha: tier === 'large' ? 0.18 + Math.random() * 0.16 : 0.28 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.5,
        vRot: (Math.random() - 0.5) * 0.003,
        sparkleSpeed: 0.9 + Math.random() * 1.1,
        motion: motions[idx % motions.length],
        ampX: 14 + Math.random() * 24,
        ampY: 10 + Math.random() * 18,
      };
    });

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.012; // slower global time step
      ctx.clearRect(0, 0, width, height);

      for (const h of hearts) {
        if (!prefersReduced) {
          h.rot += h.vRot;

          if (h.motion === 'rise') {
            h.x += h.vx + Math.sin(tick * 0.7 + h.phase) * 0.14;
            h.y += h.vy;
            if (h.y < -32) {
              h.y = height + 32;
              h.x = Math.random() * width;
            }
            if (h.x < -32) h.x = width + 32;
            if (h.x > width + 32) h.x = -32;
          } else if (h.motion === 'sway') {
            h.baseY += h.vy * 0.75;
            if (h.baseY < -32) {
              h.baseY = height + 32;
              h.baseX = Math.random() * width;
            }
            h.x = h.baseX + Math.sin(tick * 0.6 + h.phase) * h.ampX;
            h.y = h.baseY;
          } else {
            // gentle floating figure-8 / orbit
            h.x = h.baseX + Math.sin(tick * 0.45 + h.phase) * h.ampX;
            h.y = h.baseY + Math.cos(tick * 0.35 + h.phase) * h.ampY;
          }
        }

        const twinkle = 0.5 + 0.5 * Math.sin(tick * h.sparkleSpeed + h.phase);
        const currentAlpha = h.alpha * (0.55 + 0.45 * twinkle);
        drawHeart(ctx, h.x, h.y, h.size, h.rot, currentAlpha, twinkle);
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[1]"
    />
  );
}
