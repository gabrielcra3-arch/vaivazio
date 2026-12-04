import { cn } from '@/lib/utils'

export function Icon({
  name,
  size = 20,
  filled = false,
  className,
  style,
}: {
  name: string
  size?: number
  filled?: boolean
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <span
      aria-hidden="true"
      className={cn('material-symbols-outlined shrink-0 select-none leading-none', className)}
      style={{
        fontSize: size,
        width: size,
        height: size,
        overflow: 'hidden',
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' ${Math.min(48, Math.max(20, size))}`,
        ...style,
      }}
    >
      {name}
    </span>
  )
}
