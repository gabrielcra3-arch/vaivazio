'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { getLines, getStops, type BusLine, type Stop } from '@/lib/data'
import { Icon } from '../icon'

type SpeechRecognitionLike = {
  lang: string
  interimResults: boolean
  start: () => void
  onresult: ((e: { results: { 0: { 0: { transcript: string } } } }) => void) | null
  onend: (() => void) | null
}

const QUICK = [
  { label: 'Paradas próximas', icon: 'near_me', href: '/mapa' },
  { label: 'Trabalho', icon: 'work', href: '/linhas/010' },
  { label: 'Faculdade', icon: 'school', href: '/linhas/875M' },
]

export function SearchBox() {
  const [query, setQuery] = useState('')
  const [listening, setListening] = useState(false)
  const { data: lines = [] } = useSWR<BusLine[]>('vv:lines', getLines)
  const { data: stops = [] } = useSWR<Stop[]>('vv:stops', getStops)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const lineResults = lines.filter((l) => `${l.code} ${l.name} ${l.direction}`.toLowerCase().includes(q)).map((l) => ({
      key: `l-${l.id}`,
      href: `/linhas/${l.id}`,
      icon: 'directions_bus',
      title: `${l.code} — ${l.name}`,
      sub: `Chega em ${l.eta} min • ${l.occupancy}% de lotação`,
    }))
    const stopResults = stops.filter((s) => `${s.name} ${s.address}`.toLowerCase().includes(q)).map((s) => ({
      key: `s-${s.id}`,
      href: `/paradas/${s.id}`,
      icon: 'signpost',
      title: s.name,
      sub: `${s.address} • ${s.walk}`,
    }))
    return [...stopResults, ...lineResults].slice(0, 6)
  }, [lines, stops, query])

  const startVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike
      webkitSpeechRecognition?: new () => SpeechRecognitionLike
    }
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!Ctor) return
    const rec = new Ctor()
    rec.lang = 'pt-BR'
    rec.interimResults = false
    rec.onresult = (e) => setQuery(e.results[0][0].transcript)
    rec.onend = () => setListening(false)
    setListening(true)
    rec.start()
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="relative">
        <div className="flex w-full items-center gap-2 rounded-xl bg-surface-container-lowest px-4 py-3 shadow-sm transition-all focus-within:shadow-md focus-within:ring-2 focus-within:ring-primary-container">
          <Icon name="search" size={22} className="text-primary-container" />
          <label htmlFor="input-destino" className="sr-only">
            Para onde você vai hoje?
          </label>
          <input
            id="input-destino"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Para onde você vai hoje?"
            autoComplete="off"
            className="w-full bg-transparent text-body-md text-on-surface placeholder:text-outline focus:outline-none"
          />
          <button
            type="button"
            onClick={startVoice}
            aria-label="Buscar por voz"
            className="rounded-full p-1.5 text-primary transition-colors hover:bg-surface-container"
          >
            <Icon name="mic" size={20} filled={listening} className={listening ? 'animate-pulse' : undefined} />
          </button>
        </div>

        {query.trim() && (
          <ul className="absolute inset-x-0 top-full z-40 mt-2 flex flex-col overflow-hidden rounded-xl bg-surface-container-lowest p-1 shadow-lg">
            {results.length === 0 ? (
              <li className="px-3 py-3 text-body-sm text-secondary">Nenhuma linha ou parada encontrada.</li>
            ) : (
              results.map((r) => (
                <li key={r.key}>
                  <Link href={r.href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-surface-container-low">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-secondary-container text-primary">
                      <Icon name={r.icon} size={18} />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-label-lg font-semibold text-on-surface">{r.title}</span>
                      <span className="truncate text-label-sm text-secondary">{r.sub}</span>
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        )}
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {QUICK.map((q, i) => (
          <Link
            key={q.label}
            href={q.href}
            className={
              i === 0
                ? 'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-label-md text-on-primary shadow-xs transition-all active:scale-95'
                : 'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1.5 text-label-md text-on-surface-variant transition-colors hover:bg-surface-container'
            }
          >
            <Icon name={q.icon} size={16} />
            {q.label}
          </Link>
        ))}
      </div>
    </section>
  )
}
