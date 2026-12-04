import type { Metadata } from 'next'
import { AppHeader } from '@/components/vaivazio/app-header'
import { LiveMap } from '@/components/vaivazio/map/live-map'

export const metadata: Metadata = { title: 'Mapa ao vivo — VaiVazio' }

export default function MapPage() {
  return (
    <>
      <AppHeader title="Mapa ao vivo" />
      <main>
        <h1 className="sr-only">Mapa ao vivo de ônibus</h1>
        <LiveMap />
      </main>
    </>
  )
}
