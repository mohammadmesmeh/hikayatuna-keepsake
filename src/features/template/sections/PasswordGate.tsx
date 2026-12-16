'use client';

import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { deriveKeysFromPassword } from '@/lib/crypto/e2ee';
import type { CoupleProfile, PasswordGateData } from '../types/template.types';

interface PasswordGateProps {
  siteId?: string;
  couple: Pick<CoupleProfile, 'groomNameEn' | 'brideNameEn'>;
  data: PasswordGateData;
  e2eeEnabled?: boolean;
  kdfSalt?: string | null;
  onUnlock: (wrappingKey: CryptoKey | null) => Promise<void> | void;
}

export function PasswordGate({
  siteId,
  couple,
  data,
  e2eeEnabled = false,
  kdfSalt = null,
  onUnlock,
}: PasswordGateProps) {
  const prefersReducedMotion = useReducedMotion();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      let wrappingKey: CryptoKey | null = null;
      let bodyPayload: { password?: string; authKey?: string } = { password };

      if (e2eeEnabled && kdfSalt) {
        const derived = await deriveKeysFromPassword(password, kdfSalt);
        wrappingKey = derived.wrappingKey;
        bodyPayload = { authKey: derived.authKey };
      }

      const response = await fetch('/api/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...bodyPayload, siteId }),
      });

      const result = (await response.json()) as { valid?: boolean; error?: string };
      if (response.ok && result.valid) {
        await onUnlock(wrappingKey);
        return;
      }
      setError(result.error || data.errorMessage);
    } catch {
      setError(data.errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
      className="fixed inset-0 z-[65] bg-espresso-brown flex items-center justify-center p-6 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(92,36,43,0.42)_0%,rgba(30,20,16,0.92)_68%,#140d0a_100%)] pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-aged-gold/35 bg-warm-chocolate/55 backdrop-blur-md p-8 sm:p-10 shadow-[0_32px_90px_rgba(0,0,0,0.75)] text-center flex flex-col items-center gap-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-wax-highlight via-muted-burgundy to-wax-shadow border-2 border-aged-gold/80 shadow-[0_10px_28px_rgba(0,0,0,0.6)] flex items-center justify-center">
          <KeyRound className="w-7 h-7 text-aged-gold" aria-hidden="true" />
        </div>

        <div className="flex flex-col items-center gap-2.5">
          <span
            dir="ltr"
            className="font-editorial text-editorial-eyebrow uppercase text-aged-gold tracking-[0.24em]"
          >
            {data.eyebrow} · {couple.groomNameEn} &amp; {couple.brideNameEn}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl leading-[1.35] text-antique-cream">
            {data.title}
          </h1>
          <p className="font-handwritten text-xl text-warm-parchment/85 leading-relaxed">
            {data.subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 pt-1">
          <div className="flex flex-col gap-2">
            <label htmlFor="keepsake-password" className="sr-only">
              {data.title}
            </label>
            <div className="relative">
              <input
                id="keepsake-password"
                type={showPassword ? 'text' : 'password'}
                autoFocus
                disabled={isSubmitting}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={data.placeholder}
                className="w-full min-h-12 px-12 py-3 rounded-xl bg-espresso-brown/85 border border-aged-gold/40 text-antique-cream placeholder:text-warm-parchment/45 text-center font-body text-body-md focus:outline-none focus:border-aged-gold focus:ring-2 focus:ring-aged-gold/30 transition-colors disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 left-3 flex items-center justify-center text-aged-gold/75 hover:text-aged-gold cursor-pointer focus-visible:outline-none"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {error && (
              <p role="alert" className="font-handwritten text-base text-rose-blush">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 min-h-12 px-7 py-3 rounded-full bg-aged-gold text-on-aged-gold font-label text-lg font-bold shadow-[0_12px_30px_rgba(180,150,100,0.35)] cursor-pointer hover:brightness-105 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aged-gold disabled:opacity-70 disabled:cursor-wait"
          >
            <span>{isSubmitting ? data.checkingLabel : data.submitLabel}</span>
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
