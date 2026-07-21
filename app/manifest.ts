import type { MetadataRoute } from 'next';
import { COMPANY_NAME } from '@/lib/constants';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${COMPANY_NAME} — Employment Rights Advocates`,
    short_name: COMPANY_NAME,
    description:
      'Free, confidential case evaluation for California employees facing wrongful termination, discrimination, harassment, retaliation or unpaid wages.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0B1E4B',
    theme_color: '#1E3A8A',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
