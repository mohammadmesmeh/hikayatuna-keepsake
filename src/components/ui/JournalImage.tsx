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
}

export function JournalImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  variant = 'light',
  sizes = '(max-width: 768px) 90vw, 480px',
  priority = false,
}: JournalImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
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

  return (
    <div className="relative w-full h-full">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </div>
  );
}
