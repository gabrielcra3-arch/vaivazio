import type { Metadata } from 'next'
import { AppHeader } from '@/components/vaivazio/app-header'
import { ProfileView } from '@/components/vaivazio/profile/profile-view'

export const metadata: Metadata = { title: 'Perfil — VaiVazio' }

export default function ProfilePage() {
  return (
    <>
      <AppHeader title="Perfil" />
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pb-28 pt-20">
        <ProfileView />
      </main>
    </>
  )
}
