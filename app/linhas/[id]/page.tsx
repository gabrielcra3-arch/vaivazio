import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AppHeader } from '@/components/vaivazio/app-header'
import { BusDetail } from '@/components/vaivazio/lines/bus-detail'
import { getLine, getLines } from '@/lib/data'

export async function generateStaticParams() {
  const lines = await getLines()
  return lines.map((l) => ({ id: l.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const line = await getLine(id)
  return { title: line ? `Linha ${line.code} — VaiVazio` : 'Linha — VaiVazio' }
}

export default async function LinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const line = await getLine(id)
  if (!line) notFound()

  return (
    <>
      <AppHeader title="Detalhes do ônibus" back />
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pb-28 pt-20">
        <BusDetail line={line} />
      </main>
    </>
  )
}
