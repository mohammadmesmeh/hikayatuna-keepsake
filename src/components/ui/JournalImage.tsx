'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Image as ImageIcon } from 'lucide-react';

interface JournalImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  variant?: 'dark' | 'light';
  sizes?: string;
  priority?: boolean;
  /** For purely decorative frames: render a quiet gradient instead of a labelled placeholder. */
  decorative?: boolean;
}

/**
 * Image wrapper using `next/image` with a themed fallback. The fallback is
 * keyed to `src`, so switching images never leaves a stale error state behind.
 */
export function JournalImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  variant = 'light',
  sizes = '(max-width: 768px) 90vw, 480px',
  priority = false,
  decorative = false,
}: JournalImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  if (failedSrc === src || !src) {
    if (decorative) {
      return (
        <div
          aria-hidden="true"
          className={`w-full h-full bg-gradient-to-br from-warm-chocolate/80 via-muted-burgundy/40 to-espresso-brown/80 ${className}`}
        />
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 text-center p-4 w-full h-full ${
          variant === 'dark'
            ? 'bg-gradient-to-br from-warm-chocolate via-muted-burgundy/40 to-espresso-brown text-antique-cream/80'
            : 'bg-gradient-to-br from-warm-parchment via-light-surface-container to-light-surface-container-high text-muted-burgundy/80'
        } ${className}`}
      >
        <ImageIcon className="w-7 h-7 opacity-70" aria-hidden="true" />
        {(fallbackLabel || alt) && (
          <span className="font-handwritten text-label-sm opacity-85 line-clamp-2">
            {fallbackLabel || alt}
          </span>
        )}
      </div>
    );
  }

  const isLoaded = loadedSrc === src;

  return (
    <div className="relative w-full h-full">
      {!isLoaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 animate-pulse ${
            variant === 'dark'
              ? 'bg-gradient-to-br from-warm-chocolate/70 via-muted-burgundy/25 to-espresso-brown/70'
              : 'bg-gradient-to-br from-warm-parchment/80 via-light-surface-container to-light-surface-container-high/80'
          }`}
        />
      )}
      {src.startsWith('blob:') ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={alt}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`absolute inset-0 w-full h-full ${className} transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`${className} transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}
