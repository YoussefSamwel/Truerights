import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { SecurityShield } from '@/components/SecurityShield';
import { COMPANY_NAME } from '@/lib/constants';

const inter = Inter({ subsets: ['latin'] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://truerights.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${COMPANY_NAME} — California Employment Rights Advocates`,
    template: `%s | ${COMPANY_NAME}`,
  },
  description:
    'Free, confidential case evaluation for California employees. TrueRights connects workers facing wrongful termination, discrimination, harassment, retaliation, or unpaid wages with experienced employment attorneys.',
  applicationName: COMPANY_NAME,
  openGraph: {
    type: 'website',
    siteName: COMPANY_NAME,
    url: siteUrl,
    title: `${COMPANY_NAME} — California Employment Rights Advocates`,
    description:
      'Free, confidential case evaluation for California employees. Wrongful termination, discrimination, harassment, retaliation and unpaid wages.',
  },
  twitter: { card: 'summary_large_image' },
  // app/icon.svg, app/favicon.ico and app/apple-icon.png are picked up automatically.
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#1E3A8A',
  width: 'device-width',
  initialScale: 1,
  // Lets the page paint under the notch/home indicator; safe areas are handled in CSS.
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900`} suppressHydrationWarning>
        <SecurityShield />
        {children}
      </body>
    </html>
  );
}
