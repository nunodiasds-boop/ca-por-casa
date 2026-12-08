import { Avatar } from '@/components/Avatar'
import { useDados } from '@/core/dados/contexto'
import type { Receita, ValorOpiniao } from '@/core/dados/tipos'
import { cn } from '@/lib/utils'
import { TEXTO_OPINIAO } from './vista'

const VALORES: ValorOpiniao[] = ['repetir', 'talvez', 'nao']

/** Opinião de cada pessoa: Repetir / Talvez / Não; tocar de novo limpa. Cada um só muda a sua. */
export function Opinioes({ receita }: { receita: Receita }) {
  const { eu, nomes, receitas } = useDados()
  const pessoas = eu === 'nuno' ? (['nuno', 'rita'] as const) : (['rita', 'nuno'] as const)
  return (
    <div className="flex flex-col gap-3">
      {pessoas.map((p) => {
        const atual = receita.opinioes[p]
        return (
          <div key={p} className="flex items-center gap-3">
            <Avatar quem={p} tamanho={32} />
            {p === eu ? (
              <div
                role="group"
                aria-label={`A minha opinião sobre ${receita.titulo}`}
                className="grid flex-1 grid-cols-3 gap-2"
              >
                {VALORES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={atual === v}
                    onClick={() => void receitas.opinar(receita.id, atual === v ? null : v)}
                    className={cn(
                      'min-h-toque rounded-full border text-sm font-semibold',
                      atual === v
                        ? 'bg-acc text-on-acc border-acc'
                        : 'border-line bg-surf text-ink',
                    )}
                  >
                    {TEXTO_OPINIAO[v]}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-muted flex-1 text-sm font-semibold">
                {nomes[p]}: {atual ? TEXTO_OPINIAO[atual] : 'ainda sem opinião'}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
