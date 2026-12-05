'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { getLines, getStops, tierFor, type BusLine, type Stop } from '@/lib/data'
import { cn } from '@/lib/utils'
import { Icon } from '../icon'
import { MiniBar } from '../occupancy'

const BADGE: Record<string, { cls: string; dot: string; text: string }> = {
  low: { cls: 'bg-tertiary-fixed text-on-tertiary-fixed', dot: 'bg-tertiary', text: 'Lotação Baixa • Assentos livres' },
  mid: { cls: 'bg-secondary-container text-on-secondary-container', dot: 'bg-secondary', text: 'Lotação Moderada' },
  high: { cls: 'bg-error-container text-on-error-container', dot: 'bg-error', text: 'Lotação Alta • Poucos lugares' },
  crowded: { cls: 'bg-error-container text-on-error-container', dot: 'bg-error', text: 'Lotado • Aguarde o próximo' },
}

export function NearbyStop() {
  const { data: stops = [] } = useSWR<Stop[]>('vv:stops', getStops)
  const { data: allLines = [] } = useSWR<BusLine[]>('vv:lines', getLines)
  const stop = stops.find((s) => s.id === 'masp-trianon')
  const lines = ['010', '175P', '856R']
    .map((id) => allLines.find((l) => l.id === id))
    .filter((l) => l !== undefined)

  if (!stop) return null

  return (
    <section className="flex flex-col gap-3" aria-labelledby="perto-de-voce">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Icon name="explore" size={20} className="text-primary" />
          <h2 id="perto-de-voce" className="text-headline-sm font-bold text-primary">
            Perto de você
          </h2>
        </div>
        <span className="text-label-sm font-medium text-secondary">{stop.walkMeters}m de distância</span>
      </div>

      <div className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
        <Link href={`/paradas/${stop.id}`} className="flex items-start justify-between gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <Icon name="signpost" size={18} className="text-tertiary" />
              <span className="font-heading text-headline-sm font-bold text-on-surface">{stop.name}</span>
            </div>
            <span className="mt-0.5 text-body-sm text-secondary">
              {stop.address} • {stop.direction}
            </span>
          </div>
          <span className="shrink-0 rounded bg-secondary-container px-2 py-1 text-label-sm text-on-secondary-fixed-variant">
            Parada #{stop.number}
          </span>
        </Link>

        <ul className="flex flex-col gap-3">
          {lines.map((line) => {
            const tier = tierFor(line.occupancy)
            const badge = BADGE[tier]
            const isLow = tier === 'low'
            return (
              <li key={line.id}>
                <Link
                  href={`/linhas/${line.id}`}
                  className="flex flex-col rounded-lg bg-surface-container-low p-3 transition-colors hover:bg-surface-container"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'rounded-md px-2.5 py-0.5 font-heading text-headline-sm font-bold',
                          isLow ? 'bg-primary-fixed text-primary' : 'bg-surface-container-highest text-on-surface',
                        )}
                      >
                        {line.code}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-label-lg text-on-surface">{line.name}</span>
                        <span className="text-body-sm text-secondary">Previsão: {line.eta} min</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span
                        className={cn(
                          'text-label-lg font-bold',
                          isLow ? 'text-primary' : tier === 'mid' ? 'text-on-surface' : 'text-error',
                        )}
                      >
                        {line.occupancy}%
                      </span>
                      <span className="text-label-sm text-secondary">estimado</span>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className={cn('inline-flex items-center gap-1 rounded px-2 py-0.5', badge.cls)}>
                      <span className={cn('size-1.5 rounded-full', badge.dot)} />
                      <span className="text-label-sm font-semibold">{badge.text}</span>
                    </span>
                    <MiniBar occupancy={line.occupancy} />
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="flex items-start gap-3 rounded-lg bg-primary-container p-3">
          <Icon name="tips_and_updates" size={20} className="mt-0.5 text-tertiary-fixed" />
          <div className="flex flex-col">
            <span className="text-label-md font-bold text-primary-fixed">Dica de tranquilidade</span>
            <p className="mt-0.5 text-body-sm leading-snug text-on-primary-container">
              O ônibus seguinte da <strong className="text-primary-fixed">Linha 010</strong> passa em 8 min com previsão
              de apenas <strong className="text-primary-fixed">20% de lotação</strong>. Vale a pena esperar!
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
