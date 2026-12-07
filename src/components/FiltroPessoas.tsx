import { Avatar } from './Avatar'
import { useFiltroPessoa, type FiltroPessoa } from '@/core/pessoas/pessoas'
import { cn } from '@/lib/utils'

const OPCOES: { valor: FiltroPessoa; rotulo: string; avatar: 'ambos' | 'nuno' | 'rita' }[] = [
  { valor: 'todos', rotulo: 'Todos', avatar: 'ambos' },
  { valor: 'nuno', rotulo: 'Nuno', avatar: 'nuno' },
  { valor: 'rita', rotulo: 'Rita', avatar: 'rita' },
]

/** Filtro de pessoas (secção 4.2), partilhado por Hoje, Tarefas e Agenda. */
export function FiltroPessoas() {
  const { filtro, definir } = useFiltroPessoa()
  return (
    <div role="radiogroup" aria-label="Filtrar por pessoa" className="flex gap-2">
      {OPCOES.map((o) => {
        const ativo = filtro === o.valor
        return (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={ativo}
            onClick={() => definir(o.valor)}
            className={cn(
              'min-h-toque flex items-center gap-2 rounded-full border py-1.5 pr-4 pl-1.5 text-sm font-semibold transition-colors',
              ativo ? 'border-acc bg-soft text-ink' : 'border-line bg-surf text-muted',
            )}
          >
            <Avatar quem={o.avatar} tamanho={30} />
            {o.rotulo}
          </button>
        )
      })}
    </div>
  )
}
