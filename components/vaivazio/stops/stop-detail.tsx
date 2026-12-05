'use client'

import Link from 'next/link'
import { useState } from 'react'
import useSWR from 'swr'
import { getLines, TIER_META, tierFor, type BusLine, type Stop } from '@/lib/data'
import { useAlerts } from '@/lib/use-app-state'
import { cn } from '@/lib/utils'
import { Icon } from '../icon'
import { FavoriteButton, OccupancyBadge, SegmentBar } from '../occupancy'

const REPORT_OPTIONS = [
  { label: 'Vazio', occupancy: 20 },
  { label: 'Moderado', occupancy: 55 },
  { label: 'Cheio', occupancy: 80 },
  { label: 'Lotado', occupancy: 95 },
]

export function StopDetail({ stop }: { stop: Stop }) {
  const { isActive, toggle } = useAlerts()
  const { data: allLines = [] } = useSWR<BusLine[]>('vv:lines', getLines)
  const [reporting, setReporting] = useState(false)
  const [reported, setReported] = useState<string | null>(null)
  const alertKey = `stop:${stop.id}`
  const alertOn = isActive(alertKey)

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 self-start rounded bg-secondary-container px-2 py-0.5 text-label-sm text-on-secondary-fixed-variant">
              <Icon name="signpost" size={14} />
              Parada #{stop.number}
            </span>
            <h1 className="text-headline-md font-bold text-primary">{stop.name}</h1>
            <span className="text-body-sm text-secondary">
              {stop.address} • {stop.direction}
            </span>
          </div>
          <FavoriteButton kind="stop" id={stop.id} label={`parada ${stop.name}`} />
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-3 py-1.5 text-label-sm text-on-surface-variant">
            <Icon name="directions_walk" size={16} className="text-tertiary" />
            {stop.walk}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-3 py-1.5 text-label-sm text-on-surface-variant">
            <Icon name="directions_bus" size={16} className="text-tertiary" />
            {stop.linesServed} linhas atendem
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-3 py-1.5 text-label-sm text-on-surface-variant">
            <Icon name="accessible" size={16} className="text-tertiary" />
            Acessível
          </span>
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-xl bg-primary-container p-4">
        <Icon name="tips_and_updates" size={22} className="mt-0.5 text-tertiary-fixed" />
        <div className="flex flex-col gap-0.5">
          <span className="text-label-md font-bold text-primary-fixed">Vale a pena esperar</span>
          <p className="text-body-sm leading-relaxed text-on-primary-container">
            O próximo <strong className="text-primary-fixed">{stop.tip.line}</strong> chega em {stop.tip.eta} min com{' '}
            {stop.tip.occupancy}% de lotação. O seguinte, em {stop.tip.nextEta} min, terá apenas{' '}
            <strong className="text-primary-fixed">{stop.tip.nextOccupancy}%</strong>.
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="proximas-chegadas">
        <h2 id="proximas-chegadas" className="text-headline-sm font-bold text-primary">
          Próximas chegadas
        </h2>
        <ul className="flex flex-col gap-3">
          {[...stop.arrivals]
            .sort((a, b) => a.eta - b.eta)
            .map((arrival, i) => {
              const line = allLines.find((l) => l.id === arrival.lineId)
              const tier = tierFor(arrival.occupancy)
              return (
                <li key={`${arrival.lineId}-${i}`}>
                  <Link
                    href={`/linhas/${arrival.lineId}`}
                    className={cn(
                      'flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition-shadow hover:shadow-md',
                      arrival.calmest && 'ring-2 ring-tertiary-fixed-dim',
                    )}
                  >
                    {arrival.calmest && (
                      <span className="inline-flex items-center gap-1 self-start rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-label-sm font-semibold text-on-tertiary-fixed">
                        <Icon name="spa" size={14} />
                        Viagem mais tranquila
                      </span>
                    )}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            'flex h-11 min-w-14 items-center justify-center rounded-lg px-2 font-heading text-headline-sm font-bold',
                            tier === 'low' ? 'bg-primary-fixed text-primary' : 'bg-surface-container-highest text-on-surface',
                          )}
                        >
                          {line?.code ?? arrival.lineId}
                        </span>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-label-lg font-semibold text-on-surface">{arrival.destination}</span>
                          <span className="truncate text-label-sm text-secondary">{arrival.sub}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end">
                        <span className="font-heading text-headline-sm font-bold text-primary">{arrival.eta} min</span>
                        <span className="text-label-sm text-secondary">{arrival.time}</span>
                      </div>
                    </div>

                    {arrival.occupancy !== null ? (
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <OccupancyBadge occupancy={arrival.occupancy} size="sm" />
                          <span className="text-label-sm text-secondary">
                            {arrival.passengers}/{arrival.capacity} passageiros
                          </span>
                        </div>
                        <SegmentBar occupancy={arrival.occupancy} />
                      </div>
                    ) : (
                      <OccupancyBadge occupancy={null} size="sm" className="self-start" />
                    )}

                    <p className="text-body-sm leading-relaxed text-on-surface-variant">{arrival.note}</p>
                    <span className="flex items-center gap-1 text-label-sm text-outline">
                      <Icon name={arrival.sourceIcon} size={14} />
                      {arrival.source}
                      {arrival.updated && ` • ${arrival.updated}`}
                    </span>
                  </Link>
                </li>
              )
            })}
        </ul>
      </section>

      <section className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm" aria-live="polite">
        {reported ? (
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-tertiary-fixed text-on-tertiary-fixed">
              <Icon name="check" size={22} />
            </span>
            <div className="flex flex-col">
              <span className="text-label-lg font-semibold text-on-surface">Obrigado por contribuir!</span>
              <span className="text-body-sm text-secondary">Você informou: {reported}. Isso ajuda outros passageiros.</span>
            </div>
          </div>
        ) : reporting ? (
          <>
            <span className="text-label-lg font-semibold text-on-surface">Como está o ônibus que você pegou?</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {REPORT_OPTIONS.map((opt) => {
                const t = tierFor(opt.occupancy)
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setReported(opt.label)}
                    className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-3 text-label-md font-semibold transition-all active:scale-95"
                    style={{ backgroundColor: TIER_META[t].soft, color: TIER_META[t].ink }}
                  >
                    <span className="size-2 rounded-full" style={{ backgroundColor: TIER_META[t].color }} />
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setReporting(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-surface-container-low px-4 py-3 text-label-lg font-semibold text-primary transition-colors hover:bg-surface-container"
          >
            <Icon name="campaign" size={20} />
            Informar lotação
          </button>
        )}
      </section>

      <button
        type="button"
        aria-pressed={alertOn}
        onClick={() =>
          toggle(alertKey, {
            title: `Alertas da parada ${stop.name}`,
            body: 'Avisaremos quando um ônibus vazio estiver chegando.',
            url: `/paradas/${stop.id}`,
          })
        }
        className={cn(
          'flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-label-lg font-semibold shadow-sm transition-all active:scale-[0.98]',
          alertOn ? 'bg-secondary-container text-primary' : 'bg-primary text-on-primary hover:bg-primary-container',
        )}
      >
        <Icon name={alertOn ? 'notifications_active' : 'notifications'} size={20} filled={alertOn} />
        {alertOn ? 'Alerta de ônibus vazio ativado' : 'Avisar quando vier um ônibus vazio'}
      </button>
    </div>
  )
}
