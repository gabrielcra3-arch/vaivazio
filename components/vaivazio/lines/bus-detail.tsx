'use client'

import { TIER_META, tierFor, type BusLine } from '@/lib/data'
import { useAlerts } from '@/lib/use-app-state'
import { cn } from '@/lib/utils'
import { Icon } from '../icon'
import { FavoriteButton, LiveAgo, OccupancyBadge } from '../occupancy'

export function BusDetail({ line }: { line: BusLine }) {
  const tier = tierFor(line.occupancy)
  const meta = TIER_META[tier]
  const { isActive, toggle } = useAlerts()
  const alertKey = `line:${line.id}`
  const alertOn = isActive(alertKey)
  const radius = 42
  const circumference = 2 * Math.PI * radius

  return (
    <div className="flex flex-col gap-5">
      {/* Hero */}
      <section className="flex flex-col gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-14 min-w-16 items-center justify-center rounded-xl bg-primary-container px-2 font-heading text-headline-md font-bold text-on-primary">
              {line.code}
            </span>
            <div className="flex flex-col">
              <h1 className="font-heading text-headline-sm font-bold text-on-surface">{line.name}</h1>
              <span className="text-body-sm text-secondary">{line.direction}</span>
              <span className="text-label-sm text-outline">Veículo {line.vehicle}</span>
            </div>
          </div>
          <FavoriteButton kind="line" id={line.id} label={`linha ${line.code}`} />
        </div>

        <div className="flex items-center gap-4">
          <div className="relative size-28 shrink-0">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--surface-variant)" strokeWidth="9" />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={meta.color}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - line.occupancy / 100)}
                className="transition-[stroke-dashoffset] duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-heading text-headline-md font-bold text-on-surface">{line.occupancy}%</span>
              <span className="text-label-sm text-secondary">ocupado</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <OccupancyBadge occupancy={line.occupancy} prefix={`Lotação ${meta.label}`} />
            <span className="text-label-lg font-semibold text-on-surface">{line.freeSeats}</span>
            <span className="text-body-sm text-secondary">{line.features}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col rounded-xl bg-surface-container-low p-3">
            <span className="text-label-sm text-on-surface-variant">Chega em</span>
            <span className="font-heading text-headline-md font-bold text-primary">
              {line.eta} <span className="text-label-lg font-normal text-secondary">min</span>
            </span>
          </div>
          <div className="flex flex-col rounded-xl bg-surface-container-low p-3">
            <span className="text-label-sm text-on-surface-variant">Distância</span>
            <span className="font-heading text-headline-md font-bold text-on-surface">{line.distance}</span>
          </div>
        </div>
      </section>

      {/* Zones */}
      <section className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm" aria-labelledby="zonas">
        <div className="flex items-center gap-1.5">
          <Icon name="airline_seat_recline_normal" size={20} className="text-primary" />
          <h2 id="zonas" className="text-headline-sm font-bold text-primary">
            Lotação por área do ônibus
          </h2>
        </div>

        <div className="flex items-center gap-1 rounded-2xl bg-surface-container-low p-2" aria-hidden="true">
          <span className="flex h-16 w-6 items-center justify-center rounded-l-xl bg-surface-container-high">
            <Icon name="arrow_back" size={14} className="text-outline" />
          </span>
          {line.zones.map((zone) => (
            <div key={zone.name} className="grid flex-1 grid-cols-2 gap-1">
              {zone.seats.map((taken, i) => (
                <span
                  key={i}
                  className="h-7 rounded-md"
                  style={{ backgroundColor: taken ? TIER_META[tierFor(zone.occupancy)].color : 'var(--surface-container-lowest)' }}
                />
              ))}
            </div>
          ))}
        </div>

        <ul className="grid grid-cols-3 gap-2">
          {line.zones.map((zone) => (
            <li key={zone.name} className="flex flex-col items-center gap-1 rounded-xl bg-surface-container-low p-2">
              <span className="text-label-sm text-on-surface-variant">{zone.name}</span>
              <span className="font-heading text-headline-sm font-bold" style={{ color: TIER_META[tierFor(zone.occupancy)].ink }}>
                {zone.occupancy}%
              </span>
            </li>
          ))}
        </ul>

        <div className="flex items-start gap-2 rounded-xl bg-secondary-container p-3">
          <Icon name="lightbulb" size={18} className="mt-0.5 text-tertiary" />
          <p className="text-body-sm leading-relaxed text-on-secondary-fixed-variant">{line.zoneTip}</p>
        </div>
      </section>

      {/* Route timeline */}
      <section className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm" aria-labelledby="trajeto">
        <div className="flex items-center gap-1.5">
          <Icon name="route" size={20} className="text-primary" />
          <h2 id="trajeto" className="text-headline-sm font-bold text-primary">
            Próximas paradas
          </h2>
        </div>
        <ol className="flex flex-col">
          {line.route.map((stop, i) => {
            const last = i === line.route.length - 1
            const passed = stop.status === 'passed'
            const target = stop.status === 'target'
            return (
              <li key={stop.name} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={cn(
                      'mt-1 flex size-5 items-center justify-center rounded-full border-2',
                      passed && 'border-outline-variant bg-surface-variant',
                      target && 'border-primary bg-primary',
                      !passed && !target && 'border-primary-container bg-surface-container-lowest',
                    )}
                  >
                    {target && <Icon name="directions_bus" size={12} className="text-on-primary" />}
                  </span>
                  {!last && <span className={cn('w-0.5 flex-1', passed ? 'bg-outline-variant' : 'bg-primary-container')} />}
                </div>
                <div className={cn('flex flex-1 items-start justify-between gap-2 pb-5', passed && 'opacity-60')}>
                  <div className="flex flex-col">
                    <span className={cn('text-label-lg text-on-surface', target && 'font-bold')}>
                      {stop.name}
                      {target && <span className="ml-1.5 text-label-sm font-medium text-tertiary">(sua parada)</span>}
                    </span>
                    <span className="text-body-sm text-secondary">{stop.detail}</span>
                  </div>
                  <span
                    className="shrink-0 rounded px-2 py-0.5 text-label-sm font-semibold"
                    style={
                      stop.tagTier
                        ? { backgroundColor: TIER_META[stop.tagTier].soft, color: TIER_META[stop.tagTier].ink }
                        : { backgroundColor: 'var(--surface-variant)', color: 'var(--on-surface-variant)' }
                    }
                  >
                    {stop.tag}
                  </span>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Footer actions */}
      <section className="flex flex-col gap-3">
        <button
          type="button"
          aria-pressed={alertOn}
          onClick={() =>
            toggle(alertKey, {
              title: `Alerta ativado: linha ${line.code}`,
              body: `Avisaremos quando o ônibus estiver a 2 min da sua parada.`,
              url: `/linhas/${line.id}`,
            })
          }
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-label-lg font-semibold shadow-sm transition-all active:scale-[0.98]',
            alertOn ? 'bg-secondary-container text-primary' : 'bg-primary text-on-primary hover:bg-primary-container',
          )}
        >
          <Icon name={alertOn ? 'notifications_active' : 'notifications'} size={20} filled={alertOn} />
          {alertOn ? 'Alerta de chegada ativado' : 'Avisar quando estiver chegando'}
        </button>
        <p className="flex items-center justify-center gap-1.5 text-label-sm text-secondary">
          <Icon name="sensors" size={14} className="text-tertiary" />
          <LiveAgo start={8} /> • Confiança {line.confidence}%
        </p>
      </section>
    </div>
  )
}
