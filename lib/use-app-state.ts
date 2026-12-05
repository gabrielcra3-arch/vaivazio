'use client'

import { useCallback, useEffect, useState } from 'react'
import useSWR from 'swr'
import { supabase } from './supabase'

type Favorites = { lines: string[]; stops: string[] }

const favoritesFetcher = async (): Promise<Favorites> => {
  const { data, error } = await supabase.from('favorites').select('kind, ref_id')
  if (error) throw new Error(error.message)
  const favorites: Favorites = { lines: [], stops: [] }
  for (const row of data ?? []) {
    if (row.kind === 'line') favorites.lines.push(row.ref_id)
    else if (row.kind === 'stop') favorites.stops.push(row.ref_id)
  }
  return favorites
}

export function useFavorites() {
  const { data, mutate } = useSWR<Favorites>('vv:favorites', favoritesFetcher, {
    fallbackData: { lines: [], stops: [] },
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  })
  const favorites = data ?? { lines: [], stops: [] }

  const toggle = useCallback(
    (kind: 'lines' | 'stops', id: string) => {
      const dbKind = kind === 'lines' ? 'line' : 'stop'
      mutate(
        async (current = favorites) => {
          const list = current[kind]
          const removing = list.includes(id)
          const next = {
            ...current,
            [kind]: removing ? list.filter((x) => x !== id) : [...list, id],
          }
          if (removing) {
            const { error } = await supabase.from('favorites').delete().eq('kind', dbKind).eq('ref_id', id)
            if (error) throw new Error(error.message)
          } else {
            const { error } = await supabase.from('favorites').insert({ kind: dbKind, ref_id: id })
            if (error) throw new Error(error.message)
          }
          return next
        },
        {
          revalidate: false,
          rollbackOnError: true,
          optimisticData: (current = favorites) => {
            const list = current[kind]
            const removing = list.includes(id)
            return {
              ...current,
              [kind]: removing ? list.filter((x) => x !== id) : [...list, id],
            }
          },
        },
      )
    },
    [mutate, favorites],
  )

  return {
    favorites,
    isLineFavorite: (id: string) => favorites.lines.includes(id),
    isStopFavorite: (id: string) => favorites.stops.includes(id),
    toggleLine: (id: string) => toggle('lines', id),
    toggleStop: (id: string) => toggle('stops', id),
  }
}

const alertsFetcher = async (): Promise<string[]> => {
  const { data, error } = await supabase.from('alerts').select('key')
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => row.key)
}

export function useAlerts() {
  const { data = [], mutate } = useSWR<string[]>('vv:alerts', alertsFetcher, {
    fallbackData: [],
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  })

  const toggle = useCallback(
    async (key: string, message: { title: string; body: string; url: string }) => {
      const active = data.includes(key)
      mutate(
        async (current = []) => {
          if (active) {
            const { error } = await supabase.from('alerts').delete().eq('key', key)
            if (error) throw new Error(error.message)
            return current.filter((k) => k !== key)
          }
          const { error } = await supabase.from('alerts').insert({ key })
          if (error) throw new Error(error.message)
          return [...current, key]
        },
        {
          revalidate: false,
          rollbackOnError: true,
          optimisticData: (current = []) => (active ? current.filter((k) => k !== key) : [...current, key]),
        },
      )
      if (active || typeof window === 'undefined' || !('Notification' in window)) return
      try {
        const permission =
          Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission
        if (permission !== 'granted') return
        const reg = await navigator.serviceWorker?.getRegistration()
        if (reg) {
          reg.showNotification(message.title, { body: message.body, icon: '/icon-192x192.png', data: { url: message.url } })
        } else {
          new Notification(message.title, { body: message.body, icon: '/icon-192x192.png' })
        }
      } catch {
        // Notifications are optional; the in-app state still reflects the alert.
      }
    },
    [data, mutate],
  )

  return { alerts: data, isActive: (key: string) => data.includes(key), toggle }
}

export function useSecondsAgo(start: number) {
  const [seconds, setSeconds] = useState(start)
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => (s >= 59 ? 5 : s + 1)), 1000)
    return () => clearInterval(id)
  }, [])
  return seconds
}
