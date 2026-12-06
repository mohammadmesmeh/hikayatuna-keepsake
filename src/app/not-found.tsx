import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen w-full bg-espresso-brown text-antique-cream flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-aged-gold/35 bg-warm-chocolate/60 p-8 text-center flex flex-col items-center gap-4">
        <span dir="ltr" className="font-editorial text-editorial-eyebrow text-aged-gold tracking-[0.25em]">
          404 · NOT FOUND
        </span>
        <h1 className="font-display text-3xl text-antique-cream">الصفحة غير موجودة</h1>
        <p className="font-body text-body-md text-warm-parchment/85">
          يبدو أن الرابط الذي فتحته غير متوفر.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-aged-gold text-on-aged-gold font-label text-label-lg hover:opacity-90"
        >
          العودة إلى البداية
        </Link>
      </div>
    </div>
  );
}
