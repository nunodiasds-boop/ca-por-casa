import { useMemo, useState } from 'react'
import { Folha } from '@/components/Folha'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { interpretar, type Interpretacao } from '@/core/parser/parser'
import {
  diaMes,
  hojeEmLisboa,
  textoPeriodicidade,
  textoQuem,
  type DataLocal,
} from '@/core/recorrencia'
import { camposDe, EXEMPLOS } from './exemplos'
import { useFolhas } from '@/app/folhas'
import { deCampos, paraCampos } from '@/features/tarefas/formulario'
import { textoModo } from '@/features/tarefas/textos'
import { horaBonita } from '@/features/tarefas/vista'

const TIPO = { tarefa: 'Tarefa', conta: 'Conta', agendamento: 'Agendamento' }

function quando(r: Interpretacao, hoje: DataLocal) {
  const dia = r.proxima_data === hoje ? 'hoje' : diaMes(r.proxima_data)
  const hora = r.hora ? ` às ${horaBonita(r.hora)}` : ''
  if (r.periodicidade === 'unica') return `${dia}${hora}`
  return `${r.modo === 'fixa' ? 'próxima' : 'primeira'} a ${dia} · ${textoModo(r.modo)}`
}

/** Botão + : escrita livre com pré-visualização ao vivo (secção 6). */
export function EscritaLivre({ aoFechar }: { aoFechar: () => void }) {
  const d = useDados()
  const { mostrar } = useAvisos()
  const { abrirFormulario } = useFolhas()
  const [texto, setTexto] = useState('')
  const [aGravar, setAGravar] = useState(false)
  const hoje = hojeEmLisboa(d.agora())
  const r = useMemo(() => interpretar(texto, { hoje, eu: d.eu }), [texto, hoje, d.eu])
  const vazio = !r.titulo

  const criar = async () => {
    if (vazio) return
    setAGravar(true)
    try {
      await d.guardarItem(paraCampos(deCampos(camposDe(r), hoje), d.eu))
      mostrar(`${r.titulo}: criado`)
      aoFechar()
    } catch {
      mostrar('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    } finally {
      setAGravar(false)
    }
  }

  const linhas: [string, string][] = [
    ['Título', r.titulo || '—'],
    ['Tipo', TIPO[r.tipo]],
    [
      'Periodicidade',
      r.periodicidade === 'unica' ? 'Uma vez' : textoPeriodicidade(r.periodicidade),
    ],
    ['Quando', quando(r, hoje)],
    [
      r.tipo === 'agendamento' ? 'Quem' : 'Quem trata',
      textoQuem({ quem: r.quem, proximo_quem: null }, d.nomes),
    ],
    ['Calendário', r.para_calendario ? r.destino : 'Não vai (tarefa do dia a dia)'],
  ]

  return (
    <Folha aberta aoFechar={aoFechar} titulo="Novo">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void criar()
        }}
      >
        <label htmlFor="escrita" className="sr-only">
          Escreve como dirias
        </label>
        <textarea
          id="escrita"
          autoFocus
          rows={2}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              void criar()
            }
          }}
          placeholder="Escreve como dirias"
          className="border-line bg-surf w-full rounded-2xl border p-3 text-[17px]"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {EXEMPLOS.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setTexto(ex)}
              className="bg-soft text-ink min-h-toque rounded-full px-3 text-left text-sm font-semibold"
            >
              {ex}
            </button>
          ))}
        </div>

        <dl
          aria-live="polite"
          className="rounded-cartao border-line bg-surf divide-line mt-4 divide-y border"
        >
          {linhas.map(([k, v]) => (
            <div key={k} className="flex min-h-11 items-center gap-3 px-4 py-2">
              <dt className="text-muted w-28 shrink-0 text-sm">{k}</dt>
              <dd className="text-[15px] font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex gap-2">
          <Button type="submit" size="lg" className="flex-1" disabled={vazio || aGravar}>
            Criar
          </Button>
          <Button
            type="button"
            size="lg"
            variant="contorno"
            className="flex-1"
            onClick={() => abrirFormulario(camposDe(r))}
          >
            Mais opções
          </Button>
        </div>
      </form>
    </Folha>
  )
}
