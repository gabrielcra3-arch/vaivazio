'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { getHabitualRoutes, type HabitualRoute } from '@/lib/data'
import { cn } from '@/lib/utils'
import { Icon } from '../icon'

export function HabitualRoutes() {
  const { data: routes = [] } = useSWR<HabitualRoute[]>('vv:habitual-routes', getHabitualRoutes)

  return (
    <section className="flex flex-col gap-3" aria-labelledby="rotas-habituais">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Icon name="history" size={20} className="text-primary" />
          <h2 id="rotas-habituais" className="text-headline-sm font-bold text-primary">
            Suas rotas habituais
          </h2>
        </div>
        <Link href="/favoritos" className="text-label-sm font-semibold text-tertiary hover:underline">
          Ver todas
        </Link>
      </div>
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
        {routes.map((r) => {
          const calm = r.tier === 'low'
          return (
            <Link
              key={r.id}
              href={r.href}
              className="flex min-w-48 flex-col gap-2 rounded-xl bg-surface-container-lowest p-3 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                {r.lineId ? (
                  <span
                    className={cn(
                      'rounded px-2 py-0.5 font-heading text-headline-sm font-bold',
                      calm ? 'bg-primary-fixed text-primary' : 'bg-surface-container text-on-surface',
                    )}
                  >
                    {r.lineId}
                  </span>
                ) : (
                  <Icon name={r.icon} size={24} className="text-primary-container" />
                )}
                <Icon name="favorite" size={18} filled className="text-error" />
              </div>
              <div className="flex flex-col">
                <span className="text-label-lg font-semibold text-on-surface">{r.label}</span>
                <span className="text-body-sm text-secondary">{r.path}</span>
              </div>
              <div className={cn('mt-1 flex items-center gap-1', calm ? 'text-tertiary' : 'text-secondary')}>
                <span className={cn('size-2 rounded-full', calm ? 'bg-tertiary' : 'bg-secondary')} />
                <span className="text-label-sm font-medium">{r.status}</span>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

