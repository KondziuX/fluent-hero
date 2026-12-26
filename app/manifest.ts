import type { MetadataRoute } from 'next';
import { THEME_BACKGROUND } from '@/lib/theme';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Fluent Hero',
    short_name: 'Fluent Hero',
    description: 'Trening swobodnego mówienia po angielsku',
    lang: 'pl',
    id: '/learn',
    start_url: '/learn',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: THEME_BACKGROUND,
    theme_color: THEME_BACKGROUND,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
