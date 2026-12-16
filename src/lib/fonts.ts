import localFont from 'next/font/local';

export const rakkas = localFont({
  src: [
    { path: '../app/fonts/rakkas-arabic-1.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/rakkas-latin-2.woff2', weight: '400', style: 'normal' },
  ],
  variable: '--font-rakkas',
  display: 'swap',
});

export const arefRuqaa = localFont({
  src: [
    { path: '../app/fonts/aref-ruqaa-arabic-1.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/aref-ruqaa-latin-2.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/aref-ruqaa-arabic-3.woff2', weight: '700', style: 'normal' },
    { path: '../app/fonts/aref-ruqaa-latin-4.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-aref-ruqaa',
  display: 'swap',
});

export const amiri = localFont({
  src: [
    { path: '../app/fonts/amiri-arabic-1.woff2', weight: '400', style: 'italic' },
    { path: '../app/fonts/amiri-latin-2.woff2', weight: '400', style: 'italic' },
    { path: '../app/fonts/amiri-arabic-3.woff2', weight: '700', style: 'italic' },
    { path: '../app/fonts/amiri-latin-4.woff2', weight: '700', style: 'italic' },
    { path: '../app/fonts/amiri-arabic-5.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/amiri-latin-6.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/amiri-arabic-7.woff2', weight: '700', style: 'normal' },
    { path: '../app/fonts/amiri-latin-8.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-amiri',
  display: 'swap',
});

export const cormorantGaramond = localFont({
  src: [
    { path: '../app/fonts/cormorant-garamond-latin-1.woff2', weight: '400 600', style: 'italic' },
    { path: '../app/fonts/cormorant-garamond-latin-2.woff2', weight: '400 600', style: 'normal' },
  ],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

export const playfairDisplay = localFont({
  src: [
    { path: '../app/fonts/playfair-display-latin-1.woff2', weight: '500 700', style: 'italic' },
    { path: '../app/fonts/playfair-display-latin-2.woff2', weight: '500 700', style: 'normal' },
  ],
  variable: '--font-playfair-display',
  display: 'swap',
});

export const caveat = localFont({
  src: [{ path: '../app/fonts/caveat-latin-1.woff2', weight: '500 700', style: 'normal' }],
  variable: '--font-caveat',
  display: 'swap',
});

export const courierPrime = localFont({
  src: [
    { path: '../app/fonts/courier-prime-latin-1.woff2', weight: '400', style: 'italic' },
    { path: '../app/fonts/courier-prime-latin-2.woff2', weight: '400', style: 'normal' },
  ],
  variable: '--font-courier-prime',
  display: 'swap',
});

export const fontVariablesClassName = [
  rakkas.variable,
  arefRuqaa.variable,
  amiri.variable,
  cormorantGaramond.variable,
  playfairDisplay.variable,
  caveat.variable,
  courierPrime.variable,
].join(' ');
