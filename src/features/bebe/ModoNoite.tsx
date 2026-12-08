import { useEffect, useState } from 'react'
import { Dialog } from 'radix-ui'
import { Baby, Milk, Moon, Square, X } from 'lucide-react'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { horaEmLisboa } from '@/core/recorrencia'
import type { Registo, TipoRegisto } from '@/core/dados/tipos'
import { cn } from '@/lib/utils'
import { cronometro, duracao, TIPOS_REGISTO, ultimas24h } from './vista'

const ICONE: Record<TipoRegisto, typeof Milk> = { mamada: Milk, fralda: Baby, sono: Moon }
const ROTULO: Record<TipoRegisto, string> = { mamada: 'Mamada', fralda: 'Fralda', sono: 'Sono' }

/**
 * Modo noite (secção 7.5): ecrã escuro com três botões grandes e cronómetro.
 * Regista hora e duração; mostra as últimas 24 h. Sem gráficos nem totais.
 * Usa sempre o tema "Noite", seja qual for o tema escolhido.
 */
export function ModoNoite({ aoFechar }: { aoFechar: () => void }) {
  const { bebe } = useDados()
  const { mostrar } = useAvisos()
  const [agora, setAgora] = useState(() => Date.now())
  const lista = ultimas24h(bebe.registos, new Date(agora))
  const aDecorrer = (t: TipoRegisto) => bebe.registos.find((r) => r.tipo === t && !r.fim)
  const algumADecorrer = bebe.registos.some((r) => !r.fim)

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), algumADecorrer ? 1000 : 30_000)
    return () => clearInterval(id)
  }, [algumADecorrer])

  const tocar = async (tipo: TipoRegisto) => {
    const atual = aDecorrer(tipo)
    try {
      if (atual) await bebe.parar(atual.id)
      else {
        await bebe.comecar(tipo)
        if (tipo === 'fralda') mostrar(`Fralda registada às ${horaEmLisboa(new Date())}`)
      }
    } catch {
      mostrar('Não foi possível registar. Verifica a ligação.')
    }
  }

  return (
    <Dialog.Root open onOpenChange={(a) => !a && aoFechar()}>
      <Dialog.Portal>
        <Dialog.Content
          data-tema="noite"
          className="bg-bg text-ink fixed inset-0 z-50 flex flex-col overflow-y-auto px-4 pt-[max(env(safe-area-inset-top),16px)] pb-[calc(env(safe-area-inset-bottom)+20px)] outline-none"
        >
          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
            <div className="flex items-center gap-2">
              <Dialog.Title className="flex-1 text-2xl font-extrabold">Modo noite</Dialog.Title>
              <Dialog.Close className="border-line min-h-toque rounded-full border px-5 font-semibold">
                Sair
              </Dialog.Close>
            </div>
            <Dialog.Description className="text-muted mt-1 text-sm">
              Toca para começar; toca outra vez para parar.
            </Dialog.Description>

            <div className="mt-5 grid grid-cols-1 gap-3">
              {TIPOS_REGISTO.map(({ valor }) => {
                const atual = aDecorrer(valor)
                const Icone = atual ? Square : ICONE[valor]
                return (
                  <button
                    key={valor}
                    type="button"
                    onClick={() => void tocar(valor)}
                    aria-pressed={valor === 'fralda' ? undefined : !!atual}
                    className={cn(
                      'flex min-h-28 items-center gap-4 rounded-[22px] px-6 text-left',
                      atual ? 'bg-acc text-on-acc' : 'bg-surf border-line border',
                    )}
                  >
                    <Icone className="size-9 shrink-0" aria-hidden />
                    <span className="flex-1">
                      <span className="block text-2xl font-extrabold">
                        {atual ? `Parar ${ROTULO[valor].toLowerCase()}` : ROTULO[valor]}
                      </span>
                      {atual && (
                        <span className="block text-sm font-semibold">
                          desde as {horaEmLisboa(new Date(atual.inicio))}
                        </span>
                      )}
                    </span>
                    {atual && (
                      <span
                        className="text-3xl font-extrabold tabular-nums"
                        aria-label={`Cronómetro: ${duracao(agora - new Date(atual.inicio).getTime())}`}
                      >
                        {cronometro(agora - new Date(atual.inicio).getTime())}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <h2 className="text-muted mt-6 mb-2 text-[13px] font-bold tracking-wide uppercase">
              Últimas 24 horas
            </h2>
            {lista.length === 0 ? (
              <p className="text-muted">Nada registado.</p>
            ) : (
              <ul className="bg-surf border-line divide-line divide-y overflow-hidden rounded-[18px] border">
                {lista.map((r) => (
                  <LinhaRegisto key={r.id} r={r} agora={agora} />
                ))}
              </ul>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function LinhaRegisto({ r, agora }: { r: Registo; agora: number }) {
  const { bebe } = useDados()
  const Icone = ICONE[r.tipo]
  const inicio = new Date(r.inicio)
  const detalhe =
    r.tipo === 'fralda'
      ? null
      : r.fim
        ? duracao(new Date(r.fim).getTime() - inicio.getTime())
        : `a decorrer · ${cronometro(agora - inicio.getTime())}`
  return (
    <li className="flex min-h-14 items-center gap-3 pl-4">
      <Icone className="text-acc size-5 shrink-0" aria-hidden />
      <span className="flex-1">
        <span className="font-bold">{ROTULO[r.tipo]}</span>
        <span className="text-muted">
          {' · '}
          {horaEmLisboa(inicio)}
          {detalhe && ` · ${detalhe}`}
        </span>
      </span>
      <button
        type="button"
        aria-label={`Apagar ${ROTULO[r.tipo]} das ${horaEmLisboa(inicio)}`}
        onClick={() => void bebe.apagarRegisto(r.id)}
        className="text-muted flex size-11 items-center justify-center"
      >
        <X className="size-5" aria-hidden />
      </button>
    </li>
  )
}
