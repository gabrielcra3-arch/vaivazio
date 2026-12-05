'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { getLines, getStops, tierFor, type BusLine, type Stop } from '@/lib/data'
import { cn } from '@/lib/utils'
import { Icon } from '../icon'
import { FavoriteButton, OccupancyBadge } from '../occupancy'

const SORTS = [
  { id: 'calm', label: 'Mais vazios' },
  { id: 'eta', label: 'Chegam antes' },
  { id: 'code', label: 'Por número' },
] as const

export function LinesList() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<(typeof SORTS)[number]['id']>('calm')
  const { data } = useSWR<BusLine[]>('vv:lines', getLines)
  const { data: stops = [] } = useSWR<Stop[]>('vv:stops', getStops)
  const allLines = data ?? []

  const lines = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = allLines.filter((l) => !q || `${l.code} ${l.name} ${l.direction}`.toLowerCase().includes(q))
    return [...filtered].sort((a, b) =>
      sort === 'calm' ? a.occupancy - b.occupancy : sort === 'eta' ? a.eta - b.eta : a.code.localeCompare(b.code),
    )
  }, [allLines, query, sort])

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2 rounded-xl bg-surface-container-lowest px-4 py-3 shadow-sm focus-within:ring-2 focus-within:ring-primary-container">
        <Icon name="search" size={22} className="text-primary-container" />
        <label htmlFor="busca-linha" className="sr-only">
          Buscar linha
        </label>
        <input
          id="busca-linha"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Número ou nome da linha"
          className="w-full bg-transparent text-body-md text-on-surface placeholder:text-outline focus:outline-none"
        />
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="Ordenar linhas">
        {SORTS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={sort === s.id}
            onClick={() => setSort(s.id)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-label-md transition-all active:scale-95',
              sort === s.id
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container',
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="linhas-proximas">
        <h2 id="linhas-proximas" className="text-headline-sm font-bold text-primary">
          Linhas próximas ({lines.length})
        </h2>
        {lines.length === 0 && <p className="text-body-sm text-secondary">Nenhuma linha encontrada para “{query}”.</p>}
        <ul className="flex flex-col gap-3">
          {lines.map((line) => {
            const calm = tierFor(line.occupancy) === 'low'
            return (
              <li key={line.id} className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
                <Link href={`/linhas/${line.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className={cn(
                      'flex h-12 min-w-14 items-center justify-center rounded-xl px-2 font-heading text-headline-sm font-bold',
                      calm ? 'bg-primary-fixed text-primary' : 'bg-surface-container-highest text-on-surface',
                    )}
                  >
                    {line.code}
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-label-lg font-semibold text-on-surface">{line.name}</span>
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-body-sm text-secondary">{line.eta} min</span>
                      <OccupancyBadge occupancy={line.occupancy} size="sm" />
                    </span>
                  </span>
                </Link>
                <FavoriteButton
                  kind="line"
                  id={line.id}
                  label={`linha ${line.code}`}
                  className="size-11 rounded-full hover:bg-surface-container"
                />
              </li>
            )
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="paradas-proximas">
        <h2 id="paradas-proximas" className="text-headline-sm font-bold text-primary">
          Paradas próximas
        </h2>
        <ul className="flex flex-col gap-2">
          {stops.map((stop) => (
            <li key={stop.id}>
              <Link
                href={`/paradas/${stop.id}`}
                className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3 transition-colors hover:bg-surface-container"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary-container text-primary">
                  <Icon name="signpost" size={20} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-lg font-semibold text-on-surface">{stop.name}</span>
                  <span className="truncate text-body-sm text-secondary">
                    {stop.walk} • {stop.linesServed} linhas
                  </span>
                </span>
                <Icon name="chevron_right" size={20} className="text-outline" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
