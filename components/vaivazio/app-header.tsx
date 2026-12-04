'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Icon } from './icon'

export function AppHeader({ title, section, back = false }: { title?: string; section?: string; back?: boolean }) {
  const router = useRouter()

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-surface/85 pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.03)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-xl items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-2">
          {back && (
            <button
              type="button"
              aria-label="Voltar"
              onClick={() => (window.history.length > 1 ? router.back() : router.push('/'))}
              className="-ml-2 flex size-11 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-variant/40"
            >
              <Icon name="arrow_back" size={22} />
            </button>
          )}
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <img src="/icon-192x192.png" alt="" className="size-8 shrink-0 rounded-lg" />
            {title ? (
              <h1 className="truncate font-heading text-headline-sm font-bold tracking-tight text-on-surface">{title}</h1>
            ) : (
              <span className="flex flex-col">
                <span className="font-heading text-headline-sm font-bold leading-tight tracking-tight text-primary">
                  VaiVazio
                </span>
                <span className="flex items-center gap-1 text-secondary">
                  <Icon name="location_on" size={13} className="text-primary-container" />
                  <span className="text-label-sm">São Paulo, SP</span>
                </span>
              </span>
            )}
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {section && <span className="hidden text-label-md text-on-surface sm:inline">{section}</span>}
          <Link
            href="/perfil"
            aria-label="Perfil e notificações"
            className="relative flex size-11 items-center justify-center rounded-full transition-colors hover:bg-surface-variant/40"
          >
            <img
              src="/avatar-marina.jpg"
              alt=""
              className="size-8 rounded-full object-cover shadow-[0_2px_6px_rgba(41,53,47,0.12)]"
            />
            <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-primary-container ring-2 ring-surface" />
          </Link>
        </div>
      </div>
    </header>
  )
}
