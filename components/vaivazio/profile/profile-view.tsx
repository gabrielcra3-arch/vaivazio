'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { supabase } from '@/lib/supabase'
import { useAlerts, useFavorites } from '@/lib/use-app-state'
import { cn } from '@/lib/utils'
import { Icon } from '../icon'
import type { InstallPromptEvent } from '../pwa-register'

const PREFS = [
  { id: 'calm', icon: 'spa', label: 'Priorizar ônibus vazios', sub: 'Sugerir esperar quando o próximo for mais tranquilo', on: true },
  { id: 'access', icon: 'accessible', label: 'Apenas veículos acessíveis', sub: 'Piso baixo e elevador', on: false },
  { id: 'push', icon: 'notifications', label: 'Notificações de chegada', sub: 'Aviso 2 min antes do ônibus', on: true },
]

export function ProfileView() {
  const { favorites } = useFavorites()
  const { alerts } = useAlerts()
  const { data: installPrompt, mutate } = useSWR<InstallPromptEvent | null>('vv:install-prompt', null, {
    fallbackData: null,
    revalidateOnFocus: false,
  })
  const [prefs, setPrefs] = useState<Record<string, boolean>>()
  useEffect(() => {
    supabase
      .from('preferences')
      .select('pref_id, enabled')
      .then(({ data, error }) => {
        if (!error && data) setPrefs(Object.fromEntries(data.map((p) => [p.pref_id, p.enabled])))
      })
  }, [])

  const setPref = (id: string, enabled: boolean) => {
    setPrefs((cur) => ({ ...cur, [id]: enabled }))
    supabase.from('preferences').upsert({ pref_id: id, enabled }, { onConflict: 'pref_id' }).then(({ error }) => {
      if (error) setPrefs((cur) => ({ ...cur, [id]: !enabled }))
    })
  }

  const install = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    await installPrompt.userChoice
    mutate(null, { revalidate: false })
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex items-center gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
        <img src="/avatar-marina.jpg" alt="Foto de perfil de Marina" className="size-16 rounded-full object-cover" />
        <div className="flex flex-col">
          <h1 className="text-headline-sm font-bold text-on-surface">Marina Souza</h1>
          <span className="text-body-sm text-secondary">São Paulo, SP</span>
          <span className="mt-1 inline-flex items-center gap-1 self-start rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-label-sm font-semibold text-on-tertiary-fixed">
            <Icon name="verified" size={14} />
            Colaboradora • 38 relatos
          </span>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        {[
          { value: favorites.lines.length + favorites.stops.length, label: 'Favoritos' },
          { value: alerts.length, label: 'Alertas ativos' },
          { value: '12h', label: 'Viagens calmas' },
        ].map((s) => (
          <div key={s.label} className="flex flex-col items-center rounded-xl bg-surface-container-low p-3 text-center">
            <span className="font-heading text-headline-md font-bold text-primary">{s.value}</span>
            <span className="text-label-sm text-secondary">{s.label}</span>
          </div>
        ))}
      </section>

      {installPrompt && (
        <button
          type="button"
          onClick={install}
          className="flex items-center gap-3 rounded-xl bg-primary p-4 text-left text-on-primary shadow-sm transition-all active:scale-[0.98]"
        >
          <Icon name="install_mobile" size={24} />
          <span className="flex flex-col">
            <span className="text-label-lg font-semibold">Instalar o VaiVazio</span>
            <span className="text-body-sm text-on-primary-container">Acesso rápido pela tela inicial, mesmo offline</span>
          </span>
        </button>
      )}

      <section className="flex flex-col rounded-2xl bg-surface-container-lowest p-2 shadow-sm" aria-labelledby="preferencias">
        <h2 id="preferencias" className="px-2 pb-1 pt-2 text-headline-sm font-bold text-primary">
          Preferências de viagem
        </h2>
        {PREFS.map((p) => (
          <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-xl p-2 hover:bg-surface-container-low">
            <span className="flex size-10 items-center justify-center rounded-xl bg-secondary-container text-primary">
              <Icon name={p.icon} size={20} />
            </span>
            <span className="flex flex-1 flex-col">
              <span className="text-label-lg text-on-surface">{p.label}</span>
              <span className="text-label-sm text-secondary">{p.sub}</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              className="peer sr-only"
              checked={prefs?.[p.id] ?? p.on}
              onChange={(e) => setPref(p.id, e.target.checked)}
            />
            <span
              aria-hidden="true"
              className={cn(
                'relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary-container',
                prefs?.[p.id] ? 'bg-primary' : 'bg-surface-container-highest',
              )}
            >
              <span
                className={cn(
                  'absolute top-1 size-5 rounded-full bg-surface-container-lowest shadow transition-transform',
                  prefs?.[p.id] ? 'translate-x-6' : 'translate-x-1',
                )}
              />
            </span>
          </label>
        ))}
      </section>

      <section className="flex flex-col gap-1 rounded-xl bg-surface-container p-4">
        <div className="flex items-center gap-1.5 text-primary">
          <Icon name="verified_user" size={18} />
          <span className="text-label-md font-bold">Sobre os dados</span>
        </div>
        <p className="text-body-sm leading-relaxed text-on-surface-variant">
          A lotação combina sensores APC, telemetria da frota, SPTrans Olho Vivo e relatos de passageiros como você.
        </p>
      </section>
    </div>
  )
}
