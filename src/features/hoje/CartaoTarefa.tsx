import { Check } from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { Deslizar } from '@/components/Deslizar'
import { Button } from '@/components/ui/button'
import { useDados } from '@/core/dados/contexto'
import {
  textoPeriodicidade,
  textoQuem,
  textoUltimaVez,
  ultimaVez,
  type DataLocal,
} from '@/core/recorrencia'
import { useFolhas } from '@/app/folhas'
import { cn } from '@/lib/utils'
import { useAcoesTarefa } from '@/features/tarefas/acoes'
import { avatarDe, textoEstado, type Linha } from '@/features/tarefas/vista'

/** Cartão de "Para hoje" (secção 4.5). */
export function CartaoTarefa({ linha, hoje }: { linha: Linha; hoje: DataLocal }) {
  const { nomes } = useDados()
  const { tratar, adiar } = useAcoesTarefa()
  const { abrirDetalhe } = useFolhas()
  const { item, est, conclusoes } = linha
  const atrasada = est.estado === 'atrasada'

  return (
    <Deslizar aDireita={() => void tratar(item)} aEsquerda={() => void adiar(item, 1)}>
      <div className="rounded-cartao border-line bg-surf flex items-center gap-3 border p-4">
        <Avatar quem={avatarDe(item)} tamanho={36} />
        <button
          type="button"
          onClick={() => abrirDetalhe(item.id)}
          className="min-h-toque min-w-0 flex-1 text-left"
        >
          <p className="font-bold">{item.titulo}</p>
          <p className="text-muted text-sm">
            {textoPeriodicidade(item.periodicidade)} ·{' '}
            <span className={cn(atrasada && 'text-warn font-semibold')}>
              {textoEstado(est, hoje)}
            </span>{' '}
            · {textoQuem(item, nomes)}
          </p>
          <p className="text-muted text-sm">{textoUltimaVez(ultimaVez(conclusoes), nomes)}</p>
        </button>
        <Button size="sm" onClick={() => void tratar(item)}>
          <Check aria-hidden />
          Tratado
        </Button>
      </div>
    </Deslizar>
  )
}
