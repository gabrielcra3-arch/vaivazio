'use client'

import { TIER_META, tierFor, type Tier } from '@/lib/data'
import { useFavorites, useSecondsAgo } from '@/lib/use-app-state'
import { cn } from '@/lib/utils'
import { Icon } from './icon'

export function OccupancyBadge({
  occupancy,
  prefix,
  size = 'md',
  className,
}: {
  occupancy: number | null
  prefix?: string
  size?: 'sm' | 'md'
  className?: string
}) {
  const tier = tierFor(occupancy)
  const meta = TIER_META[tier]
  const label = occupancy === null ? 'Ocupação não informada' : `${prefix ?? meta.label} (${occupancy}%)`
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap font-semibold',
        size === 'sm' ? 'rounded px-2 py-0.5 text-[11px] tracking-wide' : 'rounded-full px-2.5 py-1 text-label-sm',
        className,
      )}
      style={{ backgroundColor: meta.soft, color: meta.ink }}
    >
      <span className={cn('rounded-full', size === 'sm' ? 'size-1.5' : 'size-2')} style={{ backgroundColor: meta.color }} />
      {label}
    </span>
  )
}

export function SegmentBar({ occupancy, segments = 5 }: { occupancy: number; segments?: number }) {
  const tier = tierFor(occupancy)
  const filled = Math.max(1, Math.round((occupancy / 100) * segments))
  return (
    <div className="flex h-2 flex-1 gap-1 overflow-hidden rounded-full" role="img" aria-label={`Ocupação de ${occupancy}%`}>
      {Array.from({ length: segments }).map((_, i) => (
        <div
          key={i}
          className="h-full flex-1 rounded-sm bg-surface-variant"
          style={i < filled ? { backgroundColor: TIER_META[tier].color } : undefined}
        />
      ))}
    </div>
  )
}

export function MiniBar({ occupancy }: { occupancy: number }) {
  const tier: Tier = tierFor(occupancy)
  return (
    <div className="flex h-1.5 w-24 overflow-hidden rounded-full bg-surface-container-highest">
      <div className="h-full rounded-full" style={{ width: `${occupancy}%`, backgroundColor: TIER_META[tier].color }} />
    </div>
  )
}

export function LiveAgo({ start, prefix = 'Atualizado há' }: { start: number; prefix?: string }) {
  const seconds = useSecondsAgo(start)
  return (
    <span suppressHydrationWarning>
      {prefix} {seconds}s
    </span>
  )
}

export function FavoriteButton({
  kind,
  id,
  label,
  className,
  size = 22,
}: {
  kind: 'line' | 'stop'
  id: string
  label: string
  className?: string
  size?: number
}) {
  const { isLineFavorite, isStopFavorite, toggleLine, toggleStop } = useFavorites()
  const active = kind === 'line' ? isLineFavorite(id) : isStopFavorite(id)
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remover ${label} dos favoritos` : `Favoritar ${label}`}
      onClick={() => (kind === 'line' ? toggleLine(id) : toggleStop(id))}
      className={cn(
        'flex shrink-0 items-center justify-center transition-all active:scale-90',
        className ?? 'size-11 rounded-2xl bg-surface-container hover:bg-secondary-container',
      )}
    >
      <Icon
        name="favorite"
        size={size}
        filled={active}
        className={cn('transition-colors', active ? 'scale-110 text-error' : 'text-secondary')}
      />
    </button>
  )
}
