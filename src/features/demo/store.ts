import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  adiar,
  dataLocal,
  debitoDiretoPendente,
  desfazer,
  hojeEmLisboa,
  horaEmLisboa,
  instanteEmLisboa,
  somarDias,
  tratar,
  HORA_DEBITO_DIRETO,
  type ChavePessoa,
  type Origem,
  type PausaMotor,
} from '@/core/recorrencia'
import { CONCLUSOES_DEMO, ITENS_DEMO, type ConclusaoDemo, type ItemDemo } from './dados'

interface EstadoDemo {
  itens: ItemDemo[]
  conclusoes: ConclusaoDemo[]
  pausa: PausaMotor | null
  /** "Hoje" e hora simulados (Lisboa). */
  hoje: string
  hora: string
  /** A última conclusão feita na página, para o aviso de 5 s com Desfazer. */
  ultima: string | null
  definirAgora: (hoje: string, hora: string) => void
  tratar: (id: string, quem: ChavePessoa) => void
  desfazer: (conclusaoId: string) => void
  adiar: (id: string, dias: number) => void
  ligarPausa: (dias: number) => void
  desligarPausa: () => void
  esquecerUltima: () => void
  repor: () => void
}

let seq = 0
const novoId = () => `d${Date.now().toString(36)}${(seq++).toString(36)}`

export const agoraDe = (s: Pick<EstadoDemo, 'hoje' | 'hora'>) =>
  instanteEmLisboa(dataLocal(s.hoje), s.hora)

function aplicarTratar(
  itens: ItemDemo[],
  conclusoes: ConclusaoDemo[],
  id: string,
  quem: ChavePessoa | null,
  agora: Date,
  origem: Origem,
) {
  const item = itens.find((x) => x.id === id)!
  const r = tratar(item, { quem, agora, origem })
  const conclusao: ConclusaoDemo = { ...r.conclusao, id: novoId(), item_id: id, desfeita: false }
  return {
    itens: itens.map((x) => (x.id === id ? { ...x, ...r.item } : x)),
    conclusoes: [conclusao, ...conclusoes],
    conclusao,
  }
}

/** Faz o que o servidor fará: trata as contas com débito direto às 06:00 do dia de vencimento. */
function correrDebitos(itens: ItemDemo[], conclusoes: ConclusaoDemo[], agora: Date) {
  for (const original of itens) {
    for (let volta = 0; volta < 24; volta++) {
      const item = itens.find((x) => x.id === original.id)!
      const doItem = conclusoes.filter((c) => c.item_id === item.id)
      if (!debitoDiretoPendente(item, agora, doItem)) break
      const quando = instanteEmLisboa(dataLocal(item.proxima_data!), HORA_DEBITO_DIRETO)
      ;({ itens, conclusoes } = aplicarTratar(
        itens,
        conclusoes,
        item.id,
        null,
        quando,
        'debito_direto',
      ))
    }
  }
  return { itens, conclusoes }
}

function inicial() {
  const agora = new Date()
  const hoje = hojeEmLisboa(agora)
  const hora = horaEmLisboa(agora)
  return {
    ...correrDebitos(ITENS_DEMO, CONCLUSOES_DEMO, instanteEmLisboa(hoje, hora)),
    pausa: null,
    hoje: hoje as string,
    hora,
    ultima: null,
  }
}

export const useDemo = create<EstadoDemo>()(
  persist(
    (set, get) => ({
      ...inicial(),
      definirAgora: (hoje, hora) => {
        const s = get()
        set({
          hoje,
          hora,
          ultima: null,
          ...correrDebitos(s.itens, s.conclusoes, agoraDe({ hoje, hora })),
        })
      },
      tratar: (id, quem) => {
        const s = get()
        const r = aplicarTratar(s.itens, s.conclusoes, id, quem, agoraDe(s), 'app')
        set({ itens: r.itens, conclusoes: r.conclusoes, ultima: r.conclusao.id })
      },
      desfazer: (conclusaoId) => {
        const s = get()
        const c = s.conclusoes.find((x) => x.id === conclusaoId)
        if (!c || c.desfeita) return
        const posterior = s.conclusoes.some(
          (x) => x.item_id === c.item_id && !x.desfeita && x.id !== c.id && x.feita_em > c.feita_em,
        )
        if (posterior) return
        set({
          itens: s.itens.map((x) => (x.id === c.item_id ? { ...x, ...desfazer(c) } : x)),
          conclusoes: s.conclusoes.map((x) => (x.id === c.id ? { ...x, desfeita: true } : x)),
          ultima: null,
        })
      },
      adiar: (id, dias) => {
        const s = get()
        set({
          itens: s.itens.map((x) =>
            x.id === id ? { ...x, ...adiar(x, dias, dataLocal(s.hoje)) } : x,
          ),
        })
      },
      ligarPausa: (dias) => {
        const hoje = dataLocal(get().hoje)
        set({ pausa: { inicio: hoje, fim: somarDias(hoje, dias - 1), ativa: true } })
      },
      desligarPausa: () => {
        const { pausa, hoje } = get()
        if (!pausa) return
        // "Desligar" acaba a pausa ontem: as tarefas vencidas ficam "Hoje".
        const ontem = somarDias(dataLocal(hoje), -1)
        set({ pausa: ontem < pausa.inicio ? null : { ...pausa, fim: ontem } })
      },
      esquecerUltima: () => set({ ultima: null }),
      repor: () => set(inicial()),
    }),
    { name: 'cpc-demo', version: 1 },
  ),
)
