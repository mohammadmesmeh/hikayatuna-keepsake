'use client';

import { RotateCcw } from 'lucide-react';

interface ErrorPageProps {
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <div className="min-h-screen w-full bg-espresso-brown text-antique-cream flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-aged-gold/35 bg-warm-chocolate/60 p-8 text-center flex flex-col items-center gap-4">
        <h1 className="font-display text-3xl text-aged-gold">حدث خطأ غير متوقع</h1>
        <p className="font-body text-body-md text-warm-parchment/85">
          لم نتمكن من عرض الصفحة حاليًا. يمكنك إعادة المحاولة.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-aged-gold text-on-aged-gold font-label text-label-lg cursor-pointer hover:opacity-90"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>إعادة المحاولة</span>
        </button>
      </div>
    </div>
  );
}
