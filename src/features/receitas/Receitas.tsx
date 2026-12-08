import { useState } from 'react'
import { ChefHat, Plus } from 'lucide-react'
import { Cartao, Pagina } from '@/components/Pagina'
import { Etiqueta } from '@/components/Etiqueta'
import { FotoGuardada } from '@/components/Foto'
import { Button } from '@/components/ui/button'
import { useDados } from '@/core/dados/contexto'
import { cn } from '@/lib/utils'
import { DetalheReceita } from './DetalheReceita'
import { FormularioReceita } from './FormularioReceita'
import { FILTROS, filtrarReceitas, TEXTO_OPINIAO, type FiltroReceitas } from './vista'

type Folha = { tipo: 'detalhe'; id: string } | { tipo: 'formulario'; id?: string } | null

/** Receitas (secção 7.4): lista com filtros, opiniões e ingredientes para as compras. */
export function Receitas({ voltar = '/mais' }: { voltar?: string | null }) {
  const { receitas, nomes } = useDados()
  const [filtro, setFiltro] = useState<FiltroReceitas>('todas')
  const [folha, setFolha] = useState<Folha>(null)
  const lista = filtrarReceitas(receitas.lista, filtro)

  return (
    <Pagina titulo="Receitas" voltar={voltar ?? undefined}>
      <div
        role="radiogroup"
        aria-label="Filtro das receitas"
        className="bg-surf border-line grid grid-cols-3 rounded-full border p-1"
      >
        {FILTROS.map((f) => (
          <button
            key={f.valor}
            type="button"
            role="radio"
            aria-checked={filtro === f.valor}
            onClick={() => setFiltro(f.valor)}
            className={cn(
              'min-h-toque rounded-full px-2 py-1 text-sm leading-tight font-semibold',
              filtro === f.valor ? 'bg-acc text-on-acc' : 'text-muted',
            )}
          >
            {f.rotulo}
          </button>
        ))}
      </div>

      <Button className="mt-3" onClick={() => setFolha({ tipo: 'formulario' })}>
        <Plus aria-hidden />
        Nova receita
      </Button>

      <div className="mt-4">
        {receitas.aCarregar ? (
          <Cartao>
            <p className="text-muted">A carregar…</p>
          </Cartao>
        ) : lista.length === 0 ? (
          <Cartao>
            <p className="text-muted">
              {filtro === 'repetir'
                ? 'Ainda não há receitas que os dois queiram repetir.'
                : filtro === 'experimentar'
                  ? 'Não há receitas por experimentar.'
                  : 'Ainda não há receitas.'}
            </p>
          </Cartao>
        ) : (
          <ul className="flex flex-col gap-2">
            {lista.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setFolha({ tipo: 'detalhe', id: r.id })}
                  className="rounded-cartao border-line bg-surf flex w-full items-center gap-3 border p-3 text-left"
                >
                  {r.foto_path ? (
                    <FotoGuardada
                      caminho={r.foto_path}
                      miniatura
                      alt=""
                      className="size-16 shrink-0 rounded-2xl"
                    />
                  ) : (
                    <span className="bg-soft text-acc flex size-16 shrink-0 items-center justify-center rounded-2xl">
                      <ChefHat className="size-7" aria-hidden />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{r.titulo}</span>
                    {r.fonte && <span className="text-muted block text-sm">{r.fonte}</span>}
                    <span className="mt-1 flex flex-wrap gap-1">
                      {(['nuno', 'rita'] as const).map(
                        (p) =>
                          r.opinioes[p] && (
                            <Etiqueta
                              key={p}
                            >{`${nomes[p]}: ${TEXTO_OPINIAO[r.opinioes[p]!]}`}</Etiqueta>
                          ),
                      )}
                      {r.etiquetas.map((e) => (
                        <Etiqueta key={e}>{e}</Etiqueta>
                      ))}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {folha?.tipo === 'detalhe' && (
        <DetalheReceita
          id={folha.id}
          aoFechar={() => setFolha(null)}
          aoEditar={() => setFolha({ tipo: 'formulario', id: folha.id })}
        />
      )}
      {folha?.tipo === 'formulario' && (
        <FormularioReceita
          id={folha.id}
          aoFechar={(id) => setFolha(id ? { tipo: 'detalhe', id } : null)}
        />
      )}
    </Pagina>
  )
}
