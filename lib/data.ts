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
  zones: { name: string; occupancy: number; seats: boolean[] }[]
  zoneTip: string
  route: RouteStop[]
  map?: { x: number; y: number }
  confidence: number
}

export const LINES: BusLine[] = [
  {
    id: '010',
    code: '010',
    name: 'Centro / Terminal',
    shortDestination: 'Terminal',
    direction: 'Sentido Terminal Sul',
    nextStop: 'Al. Santos',
    eta: 3,
    distance: '380m',
    occupancy: 28,
    crowdHint: 'Muitos assentos livres',
    vehicle: '4082',
    features: 'Ar-condicionado • Piso baixo',
    freeSeats: '24 assentos livres',
    sectors: ['low', 'low', 'mid', 'empty'],
    zones: [
      { name: 'Dianteira', occupancy: 40, seats: [true, true, false, false] },
      { name: 'Meio', occupancy: 30, seats: [true, false, false, false] },
      { name: 'Traseira', occupancy: 15, seats: [false, false, true, false] },
    ],
    zoneTip: 'Área dianteira um pouco mais cheia • Área traseira com mais assentos vagos. Prefira aguardar na parte de trás da parada.',
    route: [
      { name: 'Av. Brigadeiro Luís Antônio, 2300', status: 'passed', detail: 'Passou às 14:26', tag: 'Concluído' },
      { name: 'Masp / Trianon', status: 'target', detail: 'Em 3 min • ~4 pessoas descem', tag: '+2 embarques', tagTier: 'low' },
      { name: 'Al. Santos', status: 'next', detail: 'Em 7 min (1,4 km)', tag: '+8 embarques', tagTier: 'mid' },
      { name: 'Terminal Bandeira', status: 'final', detail: 'Em 18 min (5,1 km)', tag: 'Ponto final', tagTier: 'high' },
    ],
    map: { x: 26, y: 62 },
    confidence: 96,
  },
  {
    id: '175P',
    code: '175P',
    name: 'Metrô Santana / Ana Rosa',
    shortDestination: 'Santana',
    direction: 'Sentido Santana',
    nextStop: 'Av. Brigadeiro',
    eta: 7,
    distance: '1,1 km',
    occupancy: 58,
    crowdHint: 'Lugares sentados limitados',
    vehicle: '3190',
    features: 'Via Av. 23 de Maio • Acessível',
    freeSeats: '8 assentos livres',
    sectors: ['mid', 'mid', 'high', 'low'],
    zones: [
      { name: 'Dianteira', occupancy: 65, seats: [true, true, true, false] },
      { name: 'Meio', occupancy: 55, seats: [true, false, true, true] },
      { name: 'Traseira', occupancy: 35, seats: [false, false, true, false] },
    ],
    zoneTip: 'Área dianteira: Moderada • Área traseira: Baixa (mais assentos vagos). Prefira aguardar na parte de trás da parada.',
    route: [
      { name: 'Av. Central, 420', status: 'passed', detail: 'Passou às 14:22', tag: 'Concluído' },
      { name: 'Masp / Trianon', status: 'target', detail: 'Em 7 min • ~6 pessoas descem', tag: '+5 embarques', tagTier: 'mid' },
      { name: 'Praça Santos Dumont', status: 'next', detail: 'Em 14 min (3,2 km)', tag: '+8 embarques', tagTier: 'mid' },
      { name: 'Metrô Santana', status: 'final', detail: 'Em 31 min (9,8 km)', tag: 'Ponto final', tagTier: 'high' },
    ],
    map: { x: 56, y: 46 },
    confidence: 92,
  },
  {
    id: '856R',
    code: '856R',
    name: 'Lapa / Socorro',
    shortDestination: 'Lapa',
    direction: 'Sentido Lapa',
    nextStop: 'Rua da Consolação',
    eta: 12,
    distance: '2,3 km',
    occupancy: 84,
    crowdHint: 'Viagem apenas em pé no momento',
    vehicle: '5521',
    features: 'Via Rebouças / Pinheiros',
    freeSeats: 'Sem assentos disponíveis',
    sectors: ['high', 'crowded', 'high', 'high'],
    zones: [
      { name: 'Dianteira', occupancy: 92, seats: [true, true, true, true] },
      { name: 'Meio', occupancy: 85, seats: [true, true, true, false] },
      { name: 'Traseira', occupancy: 72, seats: [true, true, false, true] },
    ],
    zoneTip: 'Ônibus cheio em todos os setores. A traseira tem um pouco mais de espaço em pé.',
    route: [
      { name: 'Av. Paulista, 900', status: 'passed', detail: 'Passou às 14:20', tag: 'Concluído' },
      { name: 'Masp / Trianon', status: 'target', detail: 'Em 12 min • ~3 pessoas descem', tag: '+11 embarques', tagTier: 'high' },
      { name: 'Rua da Consolação', status: 'next', detail: 'Em 16 min (1,9 km)', tag: '+9 embarques', tagTier: 'high' },
      { name: 'Terminal Lapa', status: 'final', detail: 'Em 38 min (11,2 km)', tag: 'Ponto final', tagTier: 'high' },
    ],
    map: { x: 79, y: 34 },
    confidence: 88,
  },
  {
    id: '875M',
    code: '875M',
    name: 'Perdizes / Masp',
    shortDestination: 'Perdizes',
    direction: 'Sentido Masp',
    nextStop: 'Av. Sumaré',
    eta: 9,
    distance: '2,8 km',
    occupancy: 46,
    crowdHint: 'Alguns assentos livres',
    vehicle: '2217',
    features: 'Ar-condicionado • Wi-Fi livre',
    freeSeats: '12 assentos livres',
    sectors: ['mid', 'low', 'low', 'mid'],
    zones: [
      { name: 'Dianteira', occupancy: 55, seats: [true, true, false, false] },
      { name: 'Meio', occupancy: 40, seats: [true, false, false, true] },
      { name: 'Traseira', occupancy: 38, seats: [false, true, false, false] },
    ],
    zoneTip: 'Ocupação bem distribuída. O meio do ônibus tem mais espaço livre.',
    route: [
      { name: 'Av. Sumaré, 1200', status: 'passed', detail: 'Passou às 14:24', tag: 'Concluído' },
      { name: 'Masp / Trianon', status: 'target', detail: 'Em 9 min • ~5 pessoas descem', tag: '+4 embarques', tagTier: 'low' },
      { name: 'Rua Augusta, 1200', status: 'next', detail: 'Em 13 min (1,2 km)', tag: '+6 embarques', tagTier: 'mid' },
      { name: 'Terminal Princesa Isabel', status: 'final', detail: 'Em 27 min (6,4 km)', tag: 'Ponto final', tagTier: 'high' },
    ],
    confidence: 94,
  },
  {
    id: '702U',
    code: '702U',
    name: 'Butantã / USP',
    shortDestination: 'USP',
    direction: 'Sentido Cidade Universitária',
    nextStop: 'Av. Rebouças',
    eta: 5,
    distance: '900m',
    occupancy: 94,
    crowdHint: 'Lotado, aguarde o próximo',
    vehicle: '6610',
    features: 'Articulado • Acessível',
    freeSeats: 'Sem espaço confortável',
    sectors: ['crowded', 'crowded', 'high', 'crowded'],
    zones: [
      { name: 'Dianteira', occupancy: 97, seats: [true, true, true, true] },
      { name: 'Meio', occupancy: 95, seats: [true, true, true, true] },
      { name: 'Traseira', occupancy: 88, seats: [true, true, true, false] },
    ],
    zoneTip: 'Veículo lotado. O próximo da linha passa em 11 min com ocupação moderada.',
    route: [
      { name: 'Metrô Consolação', status: 'passed', detail: 'Passou às 14:27', tag: 'Concluído' },
      { name: 'Masp / Trianon', status: 'target', detail: 'Em 5 min • ~2 pessoas descem', tag: '+14 embarques', tagTier: 'crowded' },
      { name: 'Av. Rebouças, 3000', status: 'next', detail: 'Em 11 min (2,6 km)', tag: '+10 embarques', tagTier: 'high' },
      { name: 'Cidade Universitária', status: 'final', detail: 'Em 34 min (10,3 km)', tag: 'Ponto final', tagTier: 'high' },
    ],
    map: { x: 14, y: 30 },
    confidence: 90,
  },
]

export function getLine(id: string) {
  return LINES.find((l) => l.id.toLowerCase() === id.toLowerCase())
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

export const STOPS: Stop[] = [
  {
    id: 'masp-trianon',
    number: '429',
    name: 'Masp / Trianon',
    direction: 'Sentido Centro',
    address: 'Av. Paulista, 1578',
    walk: 'A 85m (1 min a pé)',
    walkMeters: 85,
    linesServed: 8,
    tip: { line: '010', eta: 3, occupancy: 55, nextEta: 9, nextOccupancy: 18 },
    arrivals: [
      {
        lineId: '010',
        destination: 'Terminal Bandeira',
        sub: 'Veículo convencional • Acessível',
        eta: 3,
        time: '14:32',
        occupancy: 55,
        passengers: 32,
        capacity: 60,
        note: 'Assentos limitados, circulação livre no corredor.',
        source: 'Sensores APC integrados',
        sourceIcon: 'sensors',
        updated: 'Há 45s',
      },
      {
        lineId: '010',
        destination: 'Terminal Bandeira',
        sub: 'Ar condicionado • Wi-Fi livre',
        eta: 9,
        time: '14:38',
        occupancy: 18,
        passengers: 11,
        capacity: 60,
        note: 'Muitos assentos disponíveis. Excelente para trabalhar, ler ou descansar.',
        source: 'Telemetria direta da frota',
        sourceIcon: 'speed',
        updated: 'Há 30s',
        calmest: true,
      },
      {
        lineId: '175P',
        destination: 'Metrô Santana',
        sub: 'Via Av. 23 de Maio',
        eta: 6,
        time: '14:35',
        occupancy: 78,
        passengers: 47,
        capacity: 60,
        note: 'Ônibus cheio, poucos lugares em pé. Embarque pela porta traseira mais lento.',
        source: 'SPTrans Olho Vivo',
        sourceIcon: 'satellite_alt',
        updated: 'Há 1 min',
      },
      {
        lineId: '856R',
        destination: 'Socorro',
        sub: 'Via Rebouças / Pinheiros',
        eta: 14,
        time: '14:43',
        occupancy: null,
        note: 'Veículo sem telemetria em tempo real no momento.',
        source: 'Horário programado',
        sourceIcon: 'schedule',
        updated: '',
      },
    ],
  },
  {
    id: 'al-santos',
    number: '4110',
    name: 'Parada Al. Santos',
    direction: 'Sentido Paraíso',
    address: 'Al. Santos, 2100',
    walk: 'A 120m (2 min a pé)',
    walkMeters: 120,
    linesServed: 4,
    tip: { line: '875M', eta: 4, occupancy: 62, nextEta: 10, nextOccupancy: 24 },
    arrivals: [
      {
        lineId: '875M',
        destination: 'Perdizes',
        sub: 'Ar-condicionado • Wi-Fi livre',
        eta: 4,
        time: '14:33',
        occupancy: 62,
        passengers: 37,
        capacity: 60,
        note: 'Alguns lugares sentados no fundo do veículo.',
        source: 'Sensores APC integrados',
        sourceIcon: 'sensors',
        updated: 'Há 20s',
      },
      {
        lineId: '875M',
        destination: 'Perdizes',
        sub: 'Veículo convencional',
        eta: 10,
        time: '14:39',
        occupancy: 24,
        passengers: 14,
        capacity: 60,
        note: 'Viagem tranquila com muitos assentos vagos.',
        source: 'Telemetria direta da frota',
        sourceIcon: 'speed',
        updated: 'Há 40s',
        calmest: true,
      },
      {
        lineId: '702U',
        destination: 'Cidade Universitária',
        sub: 'Articulado • Acessível',
        eta: 7,
        time: '14:36',
        occupancy: 94,
        passengers: 112,
        capacity: 120,
        note: 'Lotado. Considere aguardar o próximo veículo.',
        source: 'SPTrans Olho Vivo',
        sourceIcon: 'satellite_alt',
        updated: 'Há 1 min',
      },
    ],
  },
  {
    id: 'augusta',
    number: '3307',
    name: 'Parada Augusta',
    direction: 'Sentido Jardins',
    address: 'Rua Augusta, 1200',
    walk: 'A 450m (6 min a pé)',
    walkMeters: 450,
    linesServed: 5,
    tip: { line: '010', eta: 5, occupancy: 38, nextEta: 12, nextOccupancy: 15 },
    arrivals: [
      {
        lineId: '010',
        destination: 'Terminal Bandeira',
        sub: 'Veículo convencional • Acessível',
        eta: 5,
        time: '14:34',
        occupancy: 38,
        passengers: 23,
        capacity: 60,
        note: 'Assentos disponíveis em todo o veículo.',
        source: 'Sensores APC integrados',
        sourceIcon: 'sensors',
        updated: 'Há 15s',
        calmest: true,
      },
      {
        lineId: '875M',
        destination: 'Perdizes',
        sub: 'Ar-condicionado',
        eta: 8,
        time: '14:37',
        occupancy: 33,
        passengers: 20,
        capacity: 60,
        note: 'Viagem tranquila, assentos livres no meio.',
        source: 'Telemetria direta da frota',
        sourceIcon: 'speed',
        updated: 'Há 50s',
      },
    ],
  },
]

export function getStop(id: string) {
  return STOPS.find((s) => s.id === id)
}

export const HABITUAL_ROUTES = [
  { id: 'trabalho', label: 'Trabalho', icon: 'work', lineId: '010', path: 'Av. Paulista → Sé', status: 'Fluxo tranquilo agora', tier: 'low' as Tier, href: '/linhas/010' },
  { id: 'faculdade', label: 'Faculdade', icon: 'school', lineId: '875M', path: 'Perdizes → Masp', status: 'Passa a cada 9 min', tier: 'mid' as Tier, href: '/linhas/875M' },
  { id: 'augusta', label: 'Parada Augusta', icon: 'pin_drop', lineId: null, path: 'Rua Augusta, 1200', status: '3 linhas vazias', tier: 'low' as Tier, href: '/paradas/augusta' },
]
