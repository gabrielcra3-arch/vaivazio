'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { getLines, getStops, tierFor, type BusLine, type Stop } from '@/lib/data'
import { useFavorites } from '@/lib/use-app-state'
import { cn } from '@/lib/utils'
import { Icon } from '../icon'
import { FavoriteButton, OccupancyBadge } from '../occupancy'

export function FavoritesView() {
  const { favorites } = useFavorites()
  const { data: allLines = [] } = useSWR<BusLine[]>('vv:lines', getLines)
  const { data: allStops = [] } = useSWR<Stop[]>('vv:stops', getStops)

  const lines = favorites.lines
    .map((id) => allLines.find((l) => l.id === id))
    .filter((l) => l !== undefined)
  const stops = favorites.stops
    .map((id) => allStops.find((s) => s.id === id))
    .filter((s) => s !== undefined)
  const empty = lines.length === 0 && stops.length === 0

  if (empty) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span className="flex size-14 items-center justify-center rounded-full bg-secondary-container text-primary">
          <Icon name="favorite" size={28} />
        </span>
        <h2 className="text-headline-sm font-bold text-on-surface">Nenhum favorito ainda</h2>
        <p className="text-body-sm text-secondary text-pretty">
          Toque no coração de uma linha ou parada para acompanhar a lotação daqui.
        </p>
        <Link href="/linhas" className="rounded-xl bg-primary px-4 py-2.5 text-label-md text-on-primary">
          Explorar linhas
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {stops.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="fav-paradas">
          <h2 id="fav-paradas" className="text-headline-sm font-bold text-primary">
            Paradas ({stops.length})
          </h2>
          <ul className="flex flex-col gap-3">
            {stops.map((stop) => {
              const next = [...stop.arrivals].sort((a, b) => a.eta - b.eta)[0]
              return (
                <li key={stop.id} className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
                  <Link href={`/paradas/${stop.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-secondary-container text-primary">
                      <Icon name="signpost" size={22} />
                    </span>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="truncate text-label-lg font-semibold text-on-surface">{stop.name}</span>
                      <span className="truncate text-body-sm text-secondary">
                        {next
                          ? `Próximo: ${next.lineId} em ${next.eta} min`
                          : 'Sem previsões de chegada no momento'}
                      </span>
                      {next && <OccupancyBadge occupancy={next.occupancy} size="sm" className="self-start" />}
                    </span>
                  </Link>
                  <FavoriteButton
                    kind="stop"
                    id={stop.id}
                    label={`parada ${stop.name}`}
                    className="size-11 rounded-full hover:bg-surface-container"
                  />
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {lines.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="fav-linhas">
          <h2 id="fav-linhas" className="text-headline-sm font-bold text-primary">
            Linhas ({lines.length})
          </h2>
          <ul className="flex flex-col gap-3">
            {lines.map((line) => (
              <li key={line.id} className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
                <Link href={`/linhas/${line.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className={cn(
                      'flex h-12 min-w-14 items-center justify-center rounded-xl px-2 font-heading text-headline-sm font-bold',
                      tierFor(line.occupancy) === 'low'
                        ? 'bg-primary-fixed text-primary'
                        : 'bg-surface-container-highest text-on-surface',
                    )}
                  >
                    {line.code}
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-label-lg font-semibold text-on-surface">{line.name}</span>
                    <span className="flex flex-wrap items-center gap-2">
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
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
