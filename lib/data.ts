import { supabase } from './supabase'

export type Tier = 'low' | 'mid' | 'high' | 'crowded' | 'unknown'

export const TIER_META: Record<
  Tier,
  { label: string; color: string; ink: string; soft: string }
> = {
  low: { label: 'Baixa', color: 'var(--occ-low)', ink: 'var(--occ-low-ink)', soft: 'rgba(83,138,104,0.15)' },
  mid: { label: 'Moderada', color: 'var(--occ-mid)', ink: 'var(--occ-mid-ink)', soft: 'rgba(217,163,74,0.15)' },
  high: { label: 'Alta', color: 'var(--occ-high)', ink: 'var(--occ-high-ink)', soft: 'rgba(201,107,89,0.15)' },
  crowded: { label: 'Lotado', color: 'var(--occ-crowded)', ink: 'var(--occ-crowded)', soft: 'rgba(150,63,55,0.15)' },
  unknown: { label: 'Não informada', color: 'var(--outline)', ink: 'var(--on-surface-variant)', soft: 'var(--surface-variant)' },
}

export function tierFor(occupancy: number | null): Tier {
  if (occupancy === null) return 'unknown'
  if (occupancy <= 40) return 'low'
  if (occupancy <= 70) return 'mid'
  if (occupancy <= 90) return 'high'
  return 'crowded'
}

export type RouteStop = {
  name: string
  status: 'passed' | 'target' | 'next' | 'final'
  detail: string
  tag: string
  tagTier?: Tier
}

type MapPos = { x: number; y: number }

type Zone = { name: string; occupancy: number; seats: boolean[] }

export type BusLine = {
  id: string
  code: string
  name: string
  shortDestination: string
  direction: string
  nextStop: string
  eta: number
  distance: string
  occupancy: number
  crowdHint: string
  vehicle: string
  features: string
  freeSeats: string
  sectors: [Tier | 'empty', Tier | 'empty', Tier | 'empty', Tier | 'empty']
  zones: Zone[]
  zoneTip: string
  route: RouteStop[]
  map?: MapPos
  confidence: number
}

type LineRow = Omit<BusLine, 'shortDestination' | 'nextStop' | 'crowdHint' | 'freeSeats' | 'zoneTip'> & {
  short_destination: string
  next_stop: string
  crowd_hint: string
  free_seats: string
  zone_tip: string
}

function toLine(row: LineRow): BusLine {
  return {
    ...row,
    shortDestination: row.short_destination,
    nextStop: row.next_stop,
    crowdHint: row.crowd_hint,
    freeSeats: row.free_seats,
    zoneTip: row.zone_tip,
  }
}

export async function getLines(): Promise<BusLine[]> {
  const { data, error } = await supabase.from('lines').select('*')
  if (error) throw new Error(error.message)
  return (data ?? []).map(toLine)
}

export async function getLine(id: string): Promise<BusLine | null> {
  const { data, error } = await supabase.from('lines').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(error.message)
  return data ? toLine(data as LineRow) : null
}

export type Arrival = {
  lineId: string
  destination: string
  sub: string
  eta: number
  time: string
  occupancy: number | null
  passengers?: number
  capacity?: number
  note: string
  source: string
  sourceIcon: string
  updated: string
  calmest?: boolean
}

export type Stop = {
  id: string
  number: string
  name: string
  direction: string
  address: string
  walk: string
  walkMeters: number
  linesServed: number
  arrivals: Arrival[]
  tip: { line: string; eta: number; occupancy: number; nextEta: number; nextOccupancy: number }
}

type StopRow = {
  id: string
  number: string
  name: string
  direction: string
  address: string
  walk: string
  walk_meters: number
  lines_served: number
  tip: Stop['tip']
}

type ArrivalRow = {
  id: string
  stop_id: string
  line_id: string
  destination: string
  sub: string
  eta: number
  time: string
  occupancy: number | null
  passengers: number | null
  capacity: number | null
  note: string
  source: string
  source_icon: string
  updated: string
  calmest: boolean
}

function toStop(row: StopRow, arrivals: ArrivalRow[]): Stop {
  return {
    id: row.id,
    number: row.number,
    name: row.name,
    direction: row.direction,
    address: row.address,
    walk: row.walk,
    walkMeters: row.walk_meters,
    linesServed: row.lines_served,
    tip: row.tip,
    arrivals: arrivals.map((a) => ({
      lineId: a.line_id,
      destination: a.destination,
      sub: a.sub,
      eta: a.eta,
      time: a.time,
      occupancy: a.occupancy,
      passengers: a.passengers ?? undefined,
      capacity: a.capacity ?? undefined,
      note: a.note,
      source: a.source,
      sourceIcon: a.source_icon,
      updated: a.updated,
      calmest: a.calmest || undefined,
    })),
  }
}

export async function getStops(): Promise<Stop[]> {
  const [stopsRes, arrivalsRes] = await Promise.all([
    supabase.from('stops').select('*'),
    supabase.from('arrivals').select('*').order('sort_order'),
  ])
  if (stopsRes.error) throw new Error(stopsRes.error.message)
  if (arrivalsRes.error) throw new Error(arrivalsRes.error.message)

  const byStop = new Map<string, ArrivalRow[]>()
  for (const a of (arrivalsRes.data ?? []) as ArrivalRow[]) {
    const list = byStop.get(a.stop_id)
    if (list) list.push(a)
    else byStop.set(a.stop_id, [a])
  }
  return ((stopsRes.data ?? []) as StopRow[]).map((s) => toStop(s, byStop.get(s.id) ?? []))
}

export async function getStop(id: string): Promise<Stop | null> {
  const { data: row, error } = await supabase.from('stops').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(error.message)
  if (!row) return null
  const { data: arrivals, error: arrError } = await supabase
    .from('arrivals')
    .select('*')
    .eq('stop_id', id)
    .order('sort_order')
  if (arrError) throw new Error(arrError.message)
  return toStop(row as StopRow, (arrivals ?? []) as ArrivalRow[])
}

export type HabitualRoute = {
  id: string
  label: string
  icon: string
  lineId: string | null
  path: string
  status: string
  tier: Tier
  href: string
}

type HabitualRouteRow = {
  id: string
  label: string
  icon: string
  line_id: string | null
  path: string
  status: string
  tier: Tier
  href: string
}

export async function getHabitualRoutes(): Promise<HabitualRoute[]> {
  const { data, error } = await supabase.from('habitual_routes').select('*').order('sort_order')
  if (error) throw new Error(error.message)
  return ((data ?? []) as HabitualRouteRow[]).map((r) => ({
    id: r.id,
    label: r.label,
    icon: r.icon,
    lineId: r.line_id,
    path: r.path,
    status: r.status,
    tier: r.tier,
    href: r.href,
  }))
}
