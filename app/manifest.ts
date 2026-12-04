import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'VaiVazio — Lotação em tempo real',
    short_name: 'VaiVazio',
    description: 'Veja a lotação dos ônibus em tempo real e viaje com tranquilidade.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#effdf3',
    theme_color: '#effdf3',
    lang: 'pt-BR',
    categories: ['travel', 'navigation', 'utilities'],
    icons: [
      { src: '/icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Mapa ao vivo', url: '/mapa', icons: [{ src: '/icon-192x192.png', sizes: '192x192' }] },
      { name: 'Favoritos', url: '/favoritos', icons: [{ src: '/icon-192x192.png', sizes: '192x192' }] },
    ],
  }
}
