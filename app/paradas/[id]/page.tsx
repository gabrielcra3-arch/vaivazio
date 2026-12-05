import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AppHeader } from '@/components/vaivazio/app-header'
import { StopDetail } from '@/components/vaivazio/stops/stop-detail'
import { getStop, getStops } from '@/lib/data'

export async function generateStaticParams() {
  const stops = await getStops()
  return stops.map((s) => ({ id: s.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const stop = await getStop(id)
  return { title: stop ? `${stop.name} — VaiVazio` : 'Parada — VaiVazio' }
}

export default async function StopPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const stop = await getStop(id)
  if (!stop) notFound()

  return (
    <>
      <AppHeader title="Parada" back />
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pb-28 pt-20">
        <StopDetail stop={stop} />
      </main>
    </>
  )
}
