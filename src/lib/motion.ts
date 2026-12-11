import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Runs a GSAP setup inside a scoped context so every tween and ScrollTrigger
 * created there is reverted when the section unmounts. When the visitor asks
 * for reduced motion, the setup is skipped entirely and the natural layout is
 * left untouched.
 */
export function createScrollScene(scope: Element, setup: () => void): () => void {
  if (prefersReducedMotion()) {
    return () => {};
  }

  const ctx = gsap.context(setup, scope);
  return () => ctx.revert();
}

export { gsap, ScrollTrigger };
