import { useState } from 'react'
import { Check, ExternalLink, Pencil, ShoppingBasket, Trash2 } from 'lucide-react'
import { Folha } from '@/components/Folha'
import { Etiqueta } from '@/components/Etiqueta'
import { FotoGuardada } from '@/components/Foto'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { ingredientesNasCompras } from '@/core/offline/compras'
import { legenda } from '@/features/tarefas/FormularioTarefa'
import { Opinioes } from './Opinioes'

/** Detalhe de uma receita: fotografia, origem, ingredientes, opiniões e compras. */
export function DetalheReceita({
  id,
  aoFechar,
  aoEditar,
}: {
  id: string
  aoFechar: () => void
  aoEditar: () => void
}) {
  const { receitas, compras } = useDados()
  const { mostrar } = useAvisos()
  const [confirmar, setConfirmar] = useState(false)
  const r = receitas.lista.find((x) => x.id === id)
  if (!r) return null
  const nasCompras = ingredientesNasCompras(compras.itens, r.id)

  return (
    <Folha aberta aoFechar={aoFechar} titulo={r.titulo}>
      <div className="flex flex-col gap-5">
        {r.foto_path && (
          <FotoGuardada
            caminho={r.foto_path}
            alt={`Fotografia de ${r.titulo}`}
            className="aspect-[4/3] w-full rounded-[18px]"
          />
        )}

        {(r.fonte || r.link || r.etiquetas.length > 0) && (
          <div className="flex flex-col gap-2">
            {r.fonte && <p className="text-muted font-semibold">Fonte: {r.fonte}</p>}
            {r.link && (
              <a
                href={r.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-acc min-h-toque inline-flex items-center gap-2 font-semibold"
              >
                <ExternalLink className="size-5" aria-hidden />
                Abrir a receita original
              </a>
            )}
            {r.etiquetas.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {r.etiquetas.map((e) => (
                  <Etiqueta key={e}>{e}</Etiqueta>
                ))}
              </div>
            )}
          </div>
        )}

        <section>
          <h3 className={legenda}>Opinião</h3>
          <Opinioes receita={r} />
        </section>

        <section>
          <h3 className={legenda}>Ingredientes</h3>
          {r.ingredientes.length ? (
            <ul className="list-disc pl-5">
              {r.ingredientes.map((i, n) => (
                <li key={n} className="py-0.5">
                  {i}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Sem ingredientes.</p>
          )}
          {r.ingredientes.length > 0 && (
            <Button
              className="mt-3 w-full"
              variant={nasCompras ? 'suave' : 'default'}
              aria-pressed={nasCompras}
              onClick={() => {
                if (nasCompras) {
                  compras.tirarIngredientes(r.id)
                  mostrar('Ingredientes tirados das compras')
                } else {
                  compras.juntarIngredientes(r.id, r.ingredientes)
                  mostrar(`Compras · Receitas · ${r.titulo}`)
                }
              }}
            >
              {nasCompras ? <Check aria-hidden /> : <ShoppingBasket aria-hidden />}
              {nasCompras ? 'Ingredientes nas compras' : 'Ingredientes para as compras'}
            </Button>
          )}
        </section>

        {r.notas && (
          <section>
            <h3 className={legenda}>Notas</h3>
            <p className="whitespace-pre-wrap">{r.notas}</p>
          </section>
        )}

        <div className="flex flex-wrap gap-2">
          <Button variant="contorno" onClick={aoEditar}>
            <Pencil aria-hidden />
            Editar
          </Button>
          {confirmar ? (
            <Button
              variant="aviso"
              onClick={async () => {
                try {
                  await receitas.apagar(r.id)
                  mostrar(`${r.titulo}: apagada`)
                  aoFechar()
                } catch {
                  mostrar('Não foi possível apagar. Verifica a ligação.')
                }
              }}
            >
              <Trash2 aria-hidden />
              Apagar mesmo
            </Button>
          ) : (
            <Button variant="fantasma" onClick={() => setConfirmar(true)}>
              <Trash2 aria-hidden />
              Apagar
            </Button>
          )}
        </div>
      </div>
    </Folha>
  )
}
