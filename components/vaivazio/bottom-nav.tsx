'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Icon } from './icon'

const ITEMS = [
  { href: '/', label: 'Início', icon: 'home', match: (p: string) => p === '/' },
  { href: '/mapa', label: 'Mapa', icon: 'map', match: (p: string) => p.startsWith('/mapa') },
  {
    href: '/linhas',
    label: 'Linhas',
    icon: 'directions_bus',
    match: (p: string) => p.startsWith('/linhas') || p.startsWith('/paradas'),
  },
  { href: '/favoritos', label: 'Favoritos', icon: 'favorite', match: (p: string) => p.startsWith('/favoritos') },
  { href: '/perfil', label: 'Perfil', icon: 'person', match: (p: string) => p.startsWith('/perfil') },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-50 bg-surface/90 pb-safe shadow-[0_-4px_20px_rgba(41,53,47,0.05)] backdrop-blur-xl"
    >
      <ul className="mx-auto flex h-16 max-w-xl items-center justify-around px-1">
        {ITEMS.map((item) => {
          const active = item.match(pathname)
          return (
            <li key={item.href} className="h-full flex-1">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group flex h-full min-h-11 flex-col items-center justify-center gap-1 transition-colors duration-200',
                  active ? 'font-semibold text-primary' : 'text-on-surface-variant hover:text-primary',
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-14 items-center justify-center rounded-full transition-colors',
                    active && 'bg-secondary-container',
                  )}
                >
                  <Icon name={item.icon} size={24} filled={active} className="transition-transform group-hover:scale-105" />
                </span>
                <span className="text-label-sm">{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
