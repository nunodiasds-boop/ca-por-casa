import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  adiar,
  dataLocal,
  debitoDiretoPendente,
  desfazer,
  estado,
  hojeEmLisboa,
  horaEmLisboa,
  instanteEmLisboa,
  somarDias,
  tratar,
  HORA_DEBITO_DIRETO,
  type ChavePessoa,
  type Origem,
} from '@/core/recorrencia'
import { aplicar, opsAdicionar, type Operacao } from '@/core/offline/compras'
import { INTERRUPTORES_POR_DEFEITO, type Interruptores } from '@/core/calendario/regras'
import type {
  Atividade,
  Marco,
  Receita,
  Registo,
  Vacina,
  CamposItem,
  LigacaoGoogle,
  CompraItem,
  Conclusao,
  Item,
  NfcTag,
  Pausa,
  Subpasso,
} from '@/core/dados/tipos'
import { gerarDemo, itemDemo } from './dados'

export type EcraDemo =
  | 'hoje'
  | 'tarefas'
  | 'compras'
  | 'agenda'
  | 'receitas'
  | 'bebe'
  | 'ferias'
  | 'guardados'
  | 'casa'
  | 'nos'
  | 'definicoes'
  | 'partilhar'
  | 'nfc'
  | 'motor'

interface EstadoDemo {
  itens: Item[]
  conclusoes: Conclusao[]
  subpassos: Subpasso[]
  nfc: NfcTag[]
  compras: CompraItem[]
  pausa: Pausa | null
  receitas: Receita[]
  /** Bebé: data prevista de nascimento (fictícia) e se já nasceu. */
  nascimento: string
  nascido: boolean
  atividades: Atividade[]
  marcos: Marco[]
  vacinas: Vacina[]
  registos: Registo[]
  /** Calendários fictícios (nada vai para a Google). */
  ligacoes: LigacaoGoogle[]
  interruptores: Interruptores
  /** Compras: simula estar sem rede; as alterações ficam pendentes até voltar. */
  semRede: boolean
  pendentes: number
  /** "Hoje" e hora simulados (Lisboa). */
  hoje: string
  hora: string
  ecra: EcraDemo
  /** Última coisa que a "Rita" fez, para o aviso na página. */
  simulado: string | null
  definirAgora: (hoje: string, hora: string) => void
  definirEcra: (e: EcraDemo) => void
  tratar: (id: string, quem: ChavePessoa, origem?: Origem) => Conclusao
  desfazer: (conclusaoId: string) => void
  adiar: (id: string, dias: number) => void
  ligarPausa: (dias: number) => void
  desligarPausa: () => void
  guardarItem: (campos: CamposItem, id?: string) => void
  apagarItem: (id: string) => void
  adicionarSubpasso: (itemId: string, texto: string) => void
  marcarSubpasso: (id: string, feito: boolean) => void
  apagarSubpasso: (id: string) => void
  operarCompras: (ops: Operacao[]) => void
  definirSemRede: (semRede: boolean) => void
  simularRita: () => void
  ligarGoogle: (quem: ChavePessoa, ligado: boolean) => void
  definirInterruptor: (chave: keyof Interruptores, ligado: boolean) => void
  /** Um evento criado no «Casa» pelo iPhone chega à Agenda como agendamento de "Ambos". */
  simularEventoCasa: () => string
  esquecerSimulado: () => void
  /** Bebé: a Rita começa uma mamada no outro telemóvel. */
  simularRitaNoite: () => string
  repor: () => void
}

let seq = 0
export const novoId = () => `d${Date.now().toString(36)}${(seq++).toString(36)}`

export const agoraDe = (s: Pick<EstadoDemo, 'hoje' | 'hora'>) =>
  instanteEmLisboa(dataLocal(s.hoje), s.hora)

function aplicarTratar(
  itens: Item[],
  conclusoes: Conclusao[],
  id: string,
  quem: ChavePessoa | null,
  agora: Date,
  origem: Origem,
) {
  const item = itens.find((x) => x.id === id)!
  const r = tratar(item, { quem, agora, origem })
  const conclusao: Conclusao = { ...r.conclusao, id: novoId(), item_id: id, desfeita: false }
  return {
    itens: itens.map((x) => (x.id === id ? { ...x, ...r.item } : x)),
    conclusoes: [conclusao, ...conclusoes],
    conclusao,
  }
}

/** Faz o que o servidor fará: trata as contas com débito direto às 06:00 do dia de vencimento. */
function correrDebitos(itens: Item[], conclusoes: Conclusao[], agora: Date) {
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

const LIGACOES_INICIAIS: LigacaoGoogle[] = [
  {
    chave: 'nuno',
    ligado: true,
    email: 'nuno@exemplo.invalid',
    erro: null,
    casa: true,
    ultima_sync: null,
  },
  { chave: 'rita', ligado: false, email: null, erro: null, casa: false, ultima_sync: null },
]

function inicial() {
  const agora = new Date()
  const hoje = hojeEmLisboa(agora)
  const hora = horaEmLisboa(agora)
  const dados = gerarDemo(hoje)
  return {
    ...dados,
    ...correrDebitos(dados.itens, dados.conclusoes, instanteEmLisboa(hoje, hora)),
    pausa: null,
    nascido: false,
    ligacoes: LIGACOES_INICIAIS,
    interruptores: INTERRUPTORES_POR_DEFEITO,
    semRede: false,
    pendentes: 0,
    hoje: hoje as string,
    hora,
    simulado: null,
  }
}

export const useDemo = create<EstadoDemo>()(
  persist(
    (set, get) => ({
      ...inicial(),
      ecra: 'hoje',
      definirAgora: (hoje, hora) => {
        const s = get()
        set({ hoje, hora, ...correrDebitos(s.itens, s.conclusoes, agoraDe({ hoje, hora })) })
      },
      definirEcra: (ecra) => set({ ecra }),
      tratar: (id, quem, origem = 'app') => {
        const s = get()
        const r = aplicarTratar(s.itens, s.conclusoes, id, quem, agoraDe(s), origem)
        set({ itens: r.itens, conclusoes: r.conclusoes })
        return r.conclusao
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
        set({
          pausa: {
            id: 'pausa',
            tipo: 'bebe',
            inicio: hoje,
            fim: somarDias(hoje, dias - 1),
            ativa: true,
          },
        })
      },
      desligarPausa: () => {
        const { pausa, hoje } = get()
        if (!pausa) return
        // "Desligar" acaba a pausa ontem: as tarefas vencidas ficam "Hoje".
        const ontem = somarDias(dataLocal(hoje), -1)
        set({ pausa: ontem < pausa.inicio ? null : { ...pausa, fim: ontem } })
      },
      guardarItem: (campos, id) => {
        const s = get()
        set({
          itens: id
            ? s.itens.map((x) => (x.id === id ? ({ ...x, ...campos } as Item) : x))
            : [...s.itens, itemDemo(novoId(), campos.titulo, campos as Partial<Item>)],
        })
      },
      apagarItem: (id) => {
        const s = get()
        set({
          itens: s.itens.filter((x) => x.id !== id),
          conclusoes: s.conclusoes.filter((x) => x.item_id !== id),
          subpassos: s.subpassos.filter((x) => x.item_id !== id),
          nfc: s.nfc.filter((x) => x.item_id !== id),
        })
      },
      adicionarSubpasso: (item_id, texto) => {
        const s = get()
        const ordem = s.subpassos.filter((x) => x.item_id === item_id).length
        set({ subpassos: [...s.subpassos, { id: novoId(), item_id, texto, feito: false, ordem }] })
      },
      marcarSubpasso: (id, feito) =>
        set({ subpassos: get().subpassos.map((x) => (x.id === id ? { ...x, feito } : x)) }),
      apagarSubpasso: (id) => set({ subpassos: get().subpassos.filter((x) => x.id !== id) }),
      operarCompras: (ops) => {
        const s = get()
        set({
          compras: ops.reduce(aplicar, s.compras),
          pendentes: s.semRede ? s.pendentes + ops.length : 0,
        })
      },
      definirSemRede: (semRede) => set({ semRede, pendentes: semRede ? get().pendentes : 0 }),
      simularRita: () => {
        const s = get()
        const hoje = dataLocal(s.hoje)
        const pausas = s.pausa ? [s.pausa] : []
        const alvo = s.itens.find((i) => {
          if (i.tipo === 'agendamento') return false
          const e = estado(i, hoje, pausas).estado
          return e === 'hoje' || e === 'atrasada'
        })
        if (alvo) {
          const r = aplicarTratar(s.itens, s.conclusoes, alvo.id, 'rita', agoraDe(s), 'app')
          set({
            itens: r.itens,
            conclusoes: r.conclusoes,
            simulado: `A Rita tratou «${alvo.titulo}».`,
          })
          return
        }
        const ops = opsAdicionar(
          s.compras,
          { nome: 'Iogurtes naturais', seccao: 'laticinios' },
          novoId(),
          new Date().toISOString(),
        )
        set({
          compras: ops.reduce(aplicar, s.compras),
          simulado: 'Nada para tratar hoje: a Rita pôs iogurtes nas compras.',
        })
      },
      ligarGoogle: (quem, ligado) =>
        set({
          ligacoes: get().ligacoes.map((l) =>
            l.chave === quem
              ? {
                  ...l,
                  ligado,
                  email: ligado ? `${quem}@exemplo.invalid` : null,
                  casa: ligado,
                }
              : l,
          ),
        }),
      definirInterruptor: (chave, ligado) =>
        set({ interruptores: { ...get().interruptores, [chave]: ligado } }),
      simularEventoCasa: () => {
        const s = get()
        const data = somarDias(dataLocal(s.hoje), 2)
        const titulo = 'Jantar com os avós'
        set({
          itens: [
            ...s.itens,
            itemDemo(novoId(), titulo, {
              tipo: 'agendamento',
              quem: 'ambos',
              proxima_data: data,
              hora: '20:00:00',
              duracao_min: 120,
              para_calendario: true,
              google_event_id: `iphone${novoId()}`,
              calendar_id: 'casa@group.calendar.google.com',
            }),
          ],
          ligacoes: s.ligacoes.map((l) =>
            l.casa ? { ...l, ultima_sync: agoraDe(s).toISOString() } : l,
          ),
        })
        return `«${titulo}» foi criado no «Casa» pelo iPhone e chegou à Agenda.`
      },
      esquecerSimulado: () => set({ simulado: null }),
      simularRitaNoite: () => {
        const s = get()
        if (s.registos.some((r) => r.tipo === 'mamada' && !r.fim))
          return 'Já há uma mamada a contar.'
        set({
          registos: [
            {
              id: novoId(),
              tipo: 'mamada',
              inicio: new Date().toISOString(),
              fim: null,
              nota: null,
            },
            ...s.registos,
          ],
        })
        return 'A Rita começou uma mamada no telemóvel dela.'
      },
      repor: () => set(inicial()),
    }),
    { name: 'cpc-demo', version: 4, migrate: () => ({ ...inicial(), ecra: 'hoje' }) as never },
  ),
)
