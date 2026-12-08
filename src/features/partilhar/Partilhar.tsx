import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Bookmark, ChefHat } from 'lucide-react'
import { Pagina } from '@/components/Pagina'
import { lerPartilha } from '@/core/guardados/preview'
import { FormularioGuardado } from '@/features/guardados/Guardados'
import { FormularioReceita } from '@/features/receitas/FormularioReceita'

/**
 * Partilhar do telemóvel para a app (Web Share Target, secções 7.4 e 7.7).
 * O manifest manda a partilha para /partilhar?title=…&text=…&url=…; aqui escolhe-se o destino.
 */
export function Partilhar({
  partilha,
  aoGuardar,
}: {
  /** Na demonstração: a partilha simulada (sem passar pelo URL). */
  partilha?: { title?: string; text?: string; url?: string }
  /** Depois de gravar (por defeito, vai para Guardados ou Receitas). */
  aoGuardar?: (destino: 'guardados' | 'receitas') => void
}) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [destino, setDestino] = useState<'guardado' | 'receita' | null>(null)
  const { link, titulo } = lerPartilha(
    partilha ?? {
      title: params.get('title'),
      text: params.get('text'),
      url: params.get('url'),
    },
  )
  const ir = aoGuardar ?? ((d: 'guardados' | 'receitas') => navigate(`/${d}`, { replace: true }))

  return (
    <Pagina titulo="Guardar na app" voltar={partilha ? undefined : '/mais'}>
      <div className="rounded-cartao border-line bg-surf border p-4">
        {titulo && <p className="font-semibold">{titulo}</p>}
        {link ? (
          <p className="text-muted text-sm break-all">{link}</p>
        ) : (
          !titulo && <p className="text-muted">Não chegou nenhum link nem texto.</p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setDestino('guardado')}
          className="rounded-cartao border-line bg-surf flex min-h-28 flex-col items-center justify-center gap-2 border p-4 font-bold"
        >
          <Bookmark className="text-acc size-8" aria-hidden />
          Guardados
        </button>
        <button
          type="button"
          onClick={() => setDestino('receita')}
          className="rounded-cartao border-line bg-surf flex min-h-28 flex-col items-center justify-center gap-2 border p-4 font-bold"
        >
          <ChefHat className="text-acc size-8" aria-hidden />
          Nova receita
        </button>
      </div>

      {destino === 'guardado' && (
        <FormularioGuardado
          inicial={{ url: link, titulo }}
          aoFechar={(id) => (id ? ir('guardados') : setDestino(null))}
        />
      )}
      {destino === 'receita' && (
        <FormularioReceita
          inicial={{ link, titulo }}
          aoFechar={(id) => (id ? ir('receitas') : setDestino(null))}
        />
      )}
    </Pagina>
  )
}
