import type { Metadata } from 'next'
import { AppHeader } from '@/components/vaivazio/app-header'
import { FavoritesView } from '@/components/vaivazio/favorites/favorites-view'

export const metadata: Metadata = { title: 'Favoritos — VaiVazio' }

export default function FavoritesPage() {
  return (
    <>
      <AppHeader title="Favoritos" />
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4 px-4 pb-28 pt-20">
        <div className="flex flex-col gap-1 pt-2">
          <h1 className="text-headline-md font-bold text-primary">Seus favoritos</h1>
          <p className="text-body-sm text-secondary">A lotação das suas linhas e paradas, num só lugar.</p>
        </div>
        <FavoritesView />
      </main>
    </>
  )
}
