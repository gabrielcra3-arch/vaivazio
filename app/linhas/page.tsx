import type { Metadata } from 'next'
import { AppHeader } from '@/components/vaivazio/app-header'
import { LinesList } from '@/components/vaivazio/lines/lines-list'

export const metadata: Metadata = { title: 'Linhas — VaiVazio' }

export default function LinesPage() {
  return (
    <>
      <AppHeader title="Linhas" />
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4 px-4 pb-28 pt-20">
        <div className="flex flex-col gap-1 pt-2">
          <h1 className="text-headline-md font-bold text-primary">Encontre sua linha</h1>
          <p className="text-body-sm text-secondary">Compare a lotação antes de sair de casa.</p>
        </div>
        <LinesList />
      </main>
    </>
  )
}
