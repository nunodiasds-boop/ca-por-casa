import { Baby, CalendarClock, ChevronRight, Sparkles } from 'lucide-react'
import { useDados } from '@/core/dados/contexto'
import { useFiltroPessoa } from '@/core/pessoas/pessoas'
import { dataLocal, hojeEmLisboa } from '@/core/recorrencia'
import { useIrPara } from '@/app/navegacao'
import { useFolhas } from '@/app/folhas'
import { avisosBebe } from '@/features/bebe/vista'

/** Faixa do bebé (secção 4, ponto 4): só aparece quando há alguma coisa a fazer. */
export function FaixaBebe() {
  const d = useDados()
  const { filtro } = useFiltroPessoa()
  const irPara = useIrPara()
  const { abrirDetalhe } = useFolhas()
  const avisos = avisosBebe({
    nascimento: d.bebe.nascimento ? dataLocal(d.bebe.nascimento) : null,
    atividades: d.bebe.atividades,
    marcos: d.bebe.marcos,
    itens: d.itens,
    hoje: hojeEmLisboa(d.agora()),
    filtro,
  })
  if (!avisos.length) return null

  return (
    <section aria-label="Bebé" className="rounded-cartao bg-soft mt-4 overflow-hidden">
      <ul className="divide-line divide-y">
        {avisos.map((a) => {
          const Icone = a.tipo === 'consulta' ? CalendarClock : a.tipo === 'marco' ? Sparkles : Baby
          return (
            <li key={a.tipo}>
              <button
                type="button"
                onClick={() =>
                  a.tipo === 'consulta'
                    ? abrirDetalhe(a.itemId)
                    : irPara('bebe', a.tipo === 'marco' ? 'marcos' : 'experimentar')
                }
                className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
              >
                <Icone className="text-acc size-5 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1">
                  {a.tipo === 'consulta' ? (
                    <>
                      <span className="block font-bold">{a.titulo}</span>
                      <span className="text-muted block text-sm font-semibold">{a.texto}</span>
                    </>
                  ) : (
                    <span className="block font-bold">{a.texto}</span>
                  )}
                </span>
                <ChevronRight className="text-muted size-5" aria-hidden />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
