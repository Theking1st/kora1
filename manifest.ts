import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kora - La mobilité intelligente',
    short_name: 'Kora',
    description: 'Application de transport VTC pour l\'Afrique',
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#FCD34D',
    orientation: 'portrait',
    scope: '/',
    icons: [
      {
        src: '/icons/icon-72x72.png',
        sizes: '72x72',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-96x96.png',
        sizes: '96x96',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-128x128.png',
        sizes: '128x128',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-144x144.png',
        sizes: '144x144',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-152x152.png',
        sizes: '152x152',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-384x384.png',
        sizes: '384x384',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
    categories: ['transport', 'travel', 'navigation', 'business'],
    lang: 'fr',
    dir: 'ltr',
    prefer_related_applications: false,
    shortcuts: [
      {
        name: 'Réserver un trajet',
        short_name: 'Réserver',
        description: 'Réserver rapidement un trajet',
        url: '/client/dashboard',
        icons: [
          {
            src: '/icons/shortcut-booking.png',
            sizes: '96x96',
          },
        ],
      },
      {
        name: 'Mes courses',
        short_name: 'Courses',
        description: 'Voir l\'historique des courses',
        url: '/client/history',
        icons: [
          {
            src: '/icons/shortcut-history.png',
            sizes: '96x96',
          },
        ],
      },
    ],
    screenshots: [
      {
        src: '/screenshots/desktop-home.png',
        sizes: '1280x720',
        type: 'image/png',
        form_factor: 'wide',
        label: 'Page d\'accueil Kora sur desktop',
      },
      {
        src: '/screenshots/mobile-home.png',
        sizes: '375x667',
        type: 'image/png',
        form_factor: 'narrow',
        label: 'Page d\'accueil Kora sur mobile',
      },
      {
        src: '/screenshots/mobile-map.png',
        sizes: '375x667',
        type: 'image/png',
        form_factor: 'narrow',
        label: 'Carte et réservation KoraGO',
      },
    ],
  };
}
