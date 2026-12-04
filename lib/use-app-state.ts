'use client'

import { useCallback, useEffect, useState } from 'react'
import useSWR from 'swr'

type Favorites = { lines: string[]; stops: string[] }

const INITIAL_FAVORITES: Favorites = { lines: ['010', '875M'], stops: ['masp-trianon', 'augusta'] }

export function useFavorites() {
  const { data, mutate } = useSWR<Favorites>('vv:favorites', null, {
    fallbackData: INITIAL_FAVORITES,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  })
  const favorites = data ?? INITIAL_FAVORITES

  const toggle = useCallback(
    (kind: 'lines' | 'stops', id: string) => {
      mutate(
        (current = INITIAL_FAVORITES) => {
          const list = current[kind]
          return {
            ...current,
            [kind]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
          }
        },
        { revalidate: false },
      )
    },
    [mutate],
  )

  return {
    favorites,
    isLineFavorite: (id: string) => favorites.lines.includes(id),
    isStopFavorite: (id: string) => favorites.stops.includes(id),
    toggleLine: (id: string) => toggle('lines', id),
    toggleStop: (id: string) => toggle('stops', id),
  }
}

export function useAlerts() {
  const { data = [], mutate } = useSWR<string[]>('vv:alerts', null, {
    fallbackData: [],
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  })

  const toggle = useCallback(
    async (key: string, message: { title: string; body: string; url: string }) => {
      const active = data.includes(key)
      mutate(active ? data.filter((k) => k !== key) : [...data, key], { revalidate: false })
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
