'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { getLines, TIER_META, tierFor, type BusLine, type Tier } from '@/lib/data'
import { cn } from '@/lib/utils'
import { Icon } from '../icon'
import { FavoriteButton, LiveAgo, OccupancyBadge, SegmentBar } from '../occupancy'

const FILTERS: { id: 'all' | 'calm' | 'fav'; label: string; icon: string }[] = [
  { id: 'all', label: 'Todos os ônibus', icon: 'directions_bus' },
  { id: 'calm', label: 'Apenas vazios', icon: 'event_seat' },
  { id: 'fav', label: 'Minhas linhas', icon: 'favorite' },
]

const FAVORITE_LINES_FALLBACK = ['010', '875M']

export function LiveMap() {
  const { data: allLines = [] } = useSWR<BusLine[]>('vv:lines', getLines)
  const [filter, setFilter] = useState<'all' | 'calm' | 'fav'>('all')
  const [selectedId, setSelectedId] = useState('175P')
  const [traffic, setTraffic] = useState(false)
  const [showRoutes, setShowRoutes] = useState(true)
  const [zoom, setZoom] = useState(1)

  const MAP_LINES = useMemo(() => allLines.filter((l) => l.map), [allLines])
  const { data: favorites } = useSWR<{ lines: string[] }>('vv:favorites')
  const FAVORITE_LINES = favorites?.lines ?? FAVORITE_LINES_FALLBACK

  const visible = useMemo(
    () =>
      MAP_LINES.filter((l) =>
        filter === 'calm' ? tierFor(l.occupancy) === 'low' : filter === 'fav' ? FAVORITE_LINES.includes(l.id) : true,
      ),
    [MAP_LINES, filter, FAVORITE_LINES],
  )
  const selected = MAP_LINES.find((l) => l.id === selectedId) ?? MAP_LINES[0]

  if (!selected) {
    return <div className="h-dvh w-full bg-map-ground" role="status" aria-label="Carregando mapa ao vivo" />
  }

  const selectedTier = tierFor(selected.occupancy)

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-map-ground">
      {/* Map canvas */}
      <div
        className="absolute inset-0 transition-transform duration-500 ease-out"
        style={{ transform: `scale(${zoom})`, transformOrigin: '50% 45%' }}
      >
        <svg
          className="absolute inset-0 size-full"
          viewBox="0 0 400 370"
          preserveAspectRatio="none"
          role="img"
          aria-label="Mapa da região da Av. Paulista com rotas de ônibus"
        >
          <g fill="var(--surface-container-high)" opacity="0.7">
            <rect x="20" y="20" width="70" height="60" rx="6" />
            <rect x="110" y="10" width="90" height="70" rx="6" />
            <rect x="230" y="20" width="60" height="80" rx="6" />
            <rect x="300" y="120" width="80" height="60" rx="6" />
            <rect x="30" y="250" width="80" height="90" rx="6" />
            <rect x="140" y="260" width="70" height="80" rx="6" />
            <rect x="250" y="270" width="110" height="70" rx="6" />
          </g>
          <rect x="150" y="110" width="70" height="55" rx="10" fill="var(--forest-fixed-dim)" opacity="0.45" />
          <rect x="40" y="110" width="60" height="70" rx="10" fill="var(--forest-fixed-dim)" opacity="0.3" />

          <g fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke">
            <path d="M0,185 L400,185" stroke="#ffffff" strokeWidth="14" vectorEffect="non-scaling-stroke" />
            <path d="M210,0 L210,370" stroke="#ffffff" strokeWidth="10" vectorEffect="non-scaling-stroke" />
            <path d="M0,330 Q200,240 400,90" stroke="#ffffff" strokeWidth="8" vectorEffect="non-scaling-stroke" />
            <path d="M120,0 L120,370" stroke="#ffffff" strokeWidth="5" vectorEffect="non-scaling-stroke" />
            <path d="M310,0 L290,370" stroke="#ffffff" strokeWidth="5" vectorEffect="non-scaling-stroke" />
          </g>

          {traffic && (
            <g fill="none" strokeLinecap="round" opacity="0.85">
              <path d="M0,185 L150,185" stroke="var(--occ-low)" strokeWidth="5" vectorEffect="non-scaling-stroke" />
              <path d="M150,185 L300,185" stroke="var(--occ-mid)" strokeWidth="5" vectorEffect="non-scaling-stroke" />
              <path d="M300,185 L400,185" stroke="var(--occ-high)" strokeWidth="5" vectorEffect="non-scaling-stroke" />
              <path d="M210,0 L210,370" stroke="var(--occ-low)" strokeWidth="4" vectorEffect="non-scaling-stroke" />
              <path d="M0,330 Q200,240 400,90" stroke="var(--occ-crowded)" strokeWidth="4" vectorEffect="non-scaling-stroke" />
            </g>
          )}

          {showRoutes && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M0,240 Q100,210 150,185 T300,120 T400,80"
                stroke="var(--brand-container)"
                strokeWidth="5"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M50,370 Q150,250 210,185 T260,50 T280,0"
                stroke="var(--occ-mid)"
                strokeWidth="4"
                strokeDasharray="8 6"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          )}

          <circle cx="150" cy="185" r="6" fill="#ffffff" stroke="var(--brand)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <circle cx="210" cy="140" r="6" fill="#ffffff" stroke="var(--brand)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <circle cx="300" cy="120" r="6" fill="#ffffff" stroke="var(--brand)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* User location */}
        <div className="absolute left-[37%] top-[54%] -translate-x-1/2 -translate-y-1/2" aria-label="Sua localização">
          <span className="relative flex size-5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary-container opacity-40" />
            <span className="relative inline-flex size-5 rounded-full border-[3px] border-surface-container-lowest bg-primary shadow-md" />
          </span>
        </div>

        {/* Bus markers */}
        {visible.map((line) => {
          const tier = tierFor(line.occupancy)
          const isSelected = line.id === selected.id
          return (
            <button
              key={line.id}
              type="button"
              onClick={() => setSelectedId(line.id)}
              aria-pressed={isSelected}
              aria-label={`Linha ${line.code}, ${TIER_META[tier].label} lotação, ${line.occupancy}%`}
              className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-transform duration-200 hover:scale-110"
              style={{ left: `${line.map!.x}%`, top: `${line.map!.y}%` }}
            >
              <span
                className={cn(
                  'flex items-center gap-1.5 rounded-full border-2 bg-surface-container-lowest px-2.5 py-1 shadow-[0_4px_10px_rgba(41,53,47,0.15)]',
                  isSelected && 'scale-110 ring-4 ring-surface-container-lowest',
                )}
                style={{ borderColor: TIER_META[tier].color }}
              >
                <span className="size-2.5 rounded-full" style={{ backgroundColor: TIER_META[tier].color }} />
                <span className="font-heading text-label-md font-bold text-on-surface">{line.code}</span>
                <Icon name="directions_bus" size={16} className="text-outline" />
              </span>
              <span
                className="-mt-0.5 size-2 rotate-45 border-b-2 border-r-2 bg-surface-container-lowest"
                style={{ borderColor: TIER_META[tier].color }}
              />
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="no-scrollbar absolute inset-x-0 top-20 z-20 mx-auto flex max-w-xl gap-2 overflow-x-auto px-4 pb-2">
        {FILTERS.map((f) => {
          const active = filter === f.id
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.id)}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-label-md shadow-sm transition-all active:scale-95',
                active
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low',
              )}
            >
              <Icon name={f.icon} size={18} filled={active && f.id === 'fav'} />
              {f.label}
            </button>
          )
        })}
      </div>

      {/* Map controls */}
      <div className="absolute right-4 top-36 z-20 flex flex-col gap-2">
        <MapControl
          icon="layers"
          label={showRoutes ? 'Ocultar rotas' : 'Mostrar rotas'}
          active={!showRoutes}
          onClick={() => setShowRoutes((v) => !v)}
        />
        <MapControl
          icon="traffic"
          label={traffic ? 'Ocultar trânsito' : 'Mostrar trânsito'}
          active={traffic}
          onClick={() => setTraffic((v) => !v)}
        />
        <MapControl icon="add" label="Aproximar" onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))} />
        <MapControl icon="remove" label="Afastar" onClick={() => setZoom((z) => Math.max(1, z - 0.15))} />
      </div>

      {/* Legend + recenter */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[19.5rem] z-20 mx-auto flex max-w-xl items-end justify-between px-4">
        <div className="pointer-events-auto flex flex-col gap-1.5 rounded-xl bg-surface-container-lowest/95 p-3 shadow-sm backdrop-blur-md">
          <span className="text-label-sm font-semibold text-on-surface">Lotação</span>
          {(['low', 'mid', 'high'] as Tier[]).map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: TIER_META[t].color }} />
              <span className="text-label-sm text-secondary">{TIER_META[t].label}</span>
            </span>
          ))}
        </div>
        <button
          type="button"
          aria-label="Centralizar na minha localização"
          onClick={() => setZoom(1)}
          className="pointer-events-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-on-primary shadow-lg transition-all hover:bg-primary-container active:scale-95"
        >
          <Icon name="my_location" size={24} />
        </button>
      </div>

      {/* Bottom sheet */}
      <section
        aria-label={`Detalhes da linha ${selected.code}`}
        className="absolute inset-x-0 bottom-16 z-30 mx-auto max-w-xl rounded-t-3xl bg-surface-container-lowest/95 px-4 pb-4 pt-2 shadow-[0_-8px_30px_rgba(41,53,47,0.12)] backdrop-blur-xl"
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-surface-variant" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-container">
              <span className="font-heading text-headline-sm font-bold text-on-primary">{selected.code}</span>
            </div>
            <div className="flex min-w-0 flex-col">
              <h2 className="truncate font-heading text-headline-sm font-bold text-on-surface">{selected.name}</h2>
              <span className="truncate text-body-sm text-secondary">
                Próxima: <span className="font-medium text-on-surface">{selected.nextStop}</span>
              </span>
            </div>
          </div>
          <FavoriteButton kind="line" id={selected.id} label={`linha ${selected.code}`} />
        </div>

        <div className="mt-4 flex items-stretch gap-3">
          <div className="flex flex-1 flex-col justify-center rounded-xl bg-surface-container-low p-3">
            <span className="text-label-sm text-on-surface-variant">Previsão</span>
            <span className="font-heading text-headline-md font-bold text-primary">
              {selected.eta} <span className="text-label-lg font-normal text-secondary">min</span>
            </span>
            <span className="text-label-sm text-secondary">{selected.distance} de distância</span>
          </div>
          <div className="flex flex-[1.4] flex-col justify-center gap-1.5 rounded-xl bg-surface-container-low p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-sm text-on-surface-variant">Lotação estimada</span>
              <OccupancyBadge occupancy={selected.occupancy} size="sm" prefix={TIER_META[selectedTier].label} />
            </div>
            <SegmentBar occupancy={selected.occupancy} />
            <span className="text-label-sm leading-tight text-secondary">{selected.crowdHint}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="flex items-center gap-1 text-label-sm text-secondary">
            <Icon name="sensors" size={14} className="text-tertiary" />
            <LiveAgo start={12} /> • Confiança {selected.confidence}%
          </span>
          <Link
            href={`/linhas/${selected.id}`}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-label-md text-on-primary shadow-sm transition-all hover:bg-primary-container active:scale-95"
          >
            <Icon name="near_me" size={18} />
            Acompanhar
          </Link>
        </div>
      </section>
    </div>
  )
}

function MapControl({
  icon,
  label,
  onClick,
  active = false,
}: {
  icon: string
  label: string
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex size-11 items-center justify-center rounded-xl shadow-sm transition-all active:scale-95',
        active
          ? 'bg-secondary-container text-primary'
          : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low',
      )}
    >
      <Icon name={icon} size={22} />
    </button>
  )
}
