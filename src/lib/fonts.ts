import {
  Amiri,
  Aref_Ruqaa,
  Caveat,
  Cormorant_Garamond,
  Courier_Prime,
  Playfair_Display,
  Rakkas,
} from 'next/font/google';

export const rakkas = Rakkas({
  subsets: ['arabic', 'latin'],
  weight: '400',
  variable: '--font-rakkas',
  display: 'swap',
});

export const arefRuqaa = Aref_Ruqaa({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-aref-ruqaa',
  display: 'swap',
});

export const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-amiri',
  display: 'swap',
});

export const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

export const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair-display',
  display: 'swap',
});

export const caveat = Caveat({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-caveat',
  display: 'swap',
});

export const courierPrime = Courier_Prime({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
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
