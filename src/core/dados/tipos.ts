import type { Tables, TablesInsert } from '../supabase/database.types'
import type { ChavePessoa, ConclusaoMotor, Nomes } from '../recorrencia'
import type { Interruptores } from '../calendario/regras'

export type Item = Tables<'item'>
export type CompraItem = Tables<'compra_item'>
export type Seccao = CompraItem['seccao']
export type Subpasso = Pick<Tables<'item_subpasso'>, 'id' | 'item_id' | 'texto' | 'feito' | 'ordem'>
export type NfcTag = Pick<Tables<'nfc_tag'>, 'id' | 'slug' | 'item_id' | 'sitio'>
export type Pausa = Pick<Tables<'pausa'>, 'id' | 'tipo' | 'inicio' | 'fim' | 'ativa'>

/** Conclusão como o motor a vê (quem tratou como "nuno"/"rita"). */
export interface Conclusao extends ConclusaoMotor {
  id: string
  item_id: string
}

/** Campos editáveis de um item (o resto vem por defeito da base de dados). */
export type CamposItem = Omit<
  TablesInsert<'item'>,
  | 'id'
  | 'agregado_id'
  | 'criado_em'
  | 'atualizado_em'
  | 'criado_por'
  | 'google_event_id'
  | 'calendar_id'
>

export interface NovoCompra {
  nome: string
  seccao: Seccao
  quantidade?: string | null
}

/**
 * Tudo o que os ecrãs Hoje, Tarefas e Compras precisam. Há duas fontes:
 * a real (Supabase + Realtime) e a fictícia da página de demonstração.
 */
export interface Dados {
  eu: ChavePessoa
  nomes: Nomes
  /** "Agora" (na demonstração é o dia simulado). */
  agora: () => Date
  aCarregar: boolean
  itens: Item[]
  conclusoes: Conclusao[]
  pausas: Pausa[]
  subpassos: Subpasso[]
  nfc: NfcTag[]
  tratar: (item: Item) => Promise<Conclusao>
  desfazer: (conclusaoId: string) => Promise<void>
  adiar: (item: Item, dias: number) => Promise<void>
  desligarPausa: (pausa: Pausa) => Promise<void>
  guardarItem: (campos: CamposItem, id?: string) => Promise<void>
  apagarItem: (id: string) => Promise<void>
  adicionarSubpasso: (itemId: string, texto: string) => Promise<void>
  marcarSubpasso: (id: string, feito: boolean) => Promise<void>
  apagarSubpasso: (id: string) => Promise<void>
  compras: Compras
  calendarios: Calendarios
}

/** Ligação Google de uma pessoa (sem tokens: esses ficam no servidor). */
export interface LigacaoGoogle {
  chave: ChavePessoa
  ligado: boolean
  email: string | null
  erro: string | null
  /** Esta conta consegue escrever no «Casa». */
  casa: boolean
  ultima_sync: string | null
}

/** Agenda › Calendários (secção 7.3). Os interruptores são iguais para os dois (decisão 07/12). */
export interface Calendarios {
  ligacoes: LigacaoGoogle[]
  interruptores: Interruptores
  /** Vai para a página de autorização da Google (conta de quem tem sessão). */
  ligar: () => Promise<void>
  desligar: () => Promise<void>
  definirInterruptor: (chave: keyof Interruptores, ligado: boolean) => Promise<void>
  /** Lê o «Casa» agora, sem esperar pelos 15 minutos. */
  sincronizar: () => Promise<void>
}

export interface Compras {
  itens: CompraItem[]
  /** Alterações à espera de rede. */
  pendentes: number
  online: boolean
  adicionar: (novo: NovoCompra) => void
  riscar: (id: string, riscado: boolean) => void
  /** "Está a acabar": põe um item da despensa na lista. */
  aAcabar: (id: string) => void
  /** Guarda (ou tira) o item na despensa de itens frequentes. Fora da lista e da despensa, sai. */
  frequente: (id: string, frequente: boolean) => void
  limparRiscados: () => void
  /** Tira da lista (um frequente volta à despensa; os outros saem). */
  apagar: (id: string) => void
}
