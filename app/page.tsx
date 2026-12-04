import { AppHeader } from '@/components/vaivazio/app-header'
import { HabitualRoutes } from '@/components/vaivazio/home/habitual-routes'
import { NearbyStop } from '@/components/vaivazio/home/nearby-stop'
import { SearchBox } from '@/components/vaivazio/home/search-box'
import { Icon } from '@/components/vaivazio/icon'
import { LiveAgo } from '@/components/vaivazio/occupancy'

export default function HomePage() {
  return (
    <>
      <AppHeader section="Início" />
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-6 px-4 pb-28 pt-20">
        <section className="flex flex-col gap-1 pt-2">
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-secondary-container px-3 py-1 text-on-secondary-fixed-variant">
            <Icon name="spa" size={15} className="text-tertiary" />
            <span className="text-label-sm tracking-wide">Viagem Serena</span>
          </span>
          <h1 className="mt-1 text-display font-bold tracking-tight text-primary text-balance">Olá, Marina!</h1>
          <p className="text-headline-sm font-medium leading-relaxed text-on-surface-variant text-pretty">
            Vamos encontrar um caminho mais tranquilo?
          </p>
          <p className="text-label-md text-secondary">Seu próximo ônibus, sem surpresas.</p>
        </section>

        <SearchBox />

        <section className="flex items-center justify-between rounded-xl bg-surface-container-lowest p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="relative flex size-3">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-tertiary-fixed-dim opacity-75" />
              <span className="relative inline-flex size-3 rounded-full bg-tertiary" />
            </span>
            <div className="flex flex-col">
              <span className="text-label-lg font-semibold text-primary">Rede operando normalmente</span>
              <span className="text-body-sm text-secondary">94% dos ônibus com sensores ativos</span>
            </div>
          </div>
          <Icon name="sensors" size={20} className="text-outline-variant" />
        </section>

        <NearbyStop />
        <HabitualRoutes />

        <section className="flex flex-col gap-1 rounded-xl bg-surface-container p-4">
          <div className="flex items-center gap-1.5 text-primary">
            <Icon name="verified_user" size={18} />
            <span className="text-label-md font-bold">Transparência em tempo real</span>
          </div>
          <p className="text-body-sm leading-relaxed text-on-surface-variant">
            Fonte: Sensores de contagem de passageiros SPTrans • <LiveAgo start={42} /> • Índice de precisão:{' '}
            <strong>Confiança alta</strong>.
          </p>
        </section>
      </main>
    </>
  )
}
