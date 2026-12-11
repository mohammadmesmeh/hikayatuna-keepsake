import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { DEFAULT_WEBSITE_DATA } from '@/features/template';
import { env } from '@/lib/config/env';
import { fontVariablesClassName } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: DEFAULT_WEBSITE_DATA.metadata.title,
  description: DEFAULT_WEBSITE_DATA.metadata.description,
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: DEFAULT_WEBSITE_DATA.metadata.title,
    description: DEFAULT_WEBSITE_DATA.metadata.description,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_WEBSITE_DATA.metadata.title,
    description: DEFAULT_WEBSITE_DATA.metadata.description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1E1410',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={DEFAULT_WEBSITE_DATA.metadata.locale}
      dir={DEFAULT_WEBSITE_DATA.metadata.direction}
      className={fontVariablesClassName}
    >
      <body className="bg-espresso-brown text-antique-cream font-body overflow-x-hidden antialiased">
        {children}
      </body>
    </html>
  );
}
