import type { Tables, TablesInsert } from '../supabase/database.types'
import type { ChavePessoa, ConclusaoMotor, Nomes } from '../recorrencia'
import type { Interruptores } from '../calendario/regras'
import type { ModuloFoto } from '../fotos/fotos'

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
  /** Ingrediente de uma receita (secção "Receitas · nome"). */
  origem_receita_id?: string | null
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
  receitas: Receitas
  bebe: Bebe
  fotos: Fotos
}

// ---------------------------------------------------------------------------
// Fotografias (secção 10)
// ---------------------------------------------------------------------------
export interface Fotos {
  /** Reduz no telemóvel (1600 px + miniatura 400 px, WebP) e envia. Devolve o caminho. */
  enviar: (modulo: ModuloFoto, ficheiro: Blob) => Promise<string>
  /** URL assinado (bucket privado). */
  url: (caminho: string, miniatura?: boolean) => Promise<string>
  apagar: (caminho: string) => Promise<void>
}

// ---------------------------------------------------------------------------
// Receitas (secção 7.4)
// ---------------------------------------------------------------------------
export type ValorOpiniao = Tables<'receita_opiniao'>['valor']

export interface Receita extends Pick<
  Tables<'receita'>,
  'id' | 'titulo' | 'link' | 'fonte' | 'notas' | 'etiquetas' | 'foto_path' | 'criado_em'
> {
  ingredientes: string[]
  opinioes: Partial<Record<ChavePessoa, ValorOpiniao>>
}

export type CamposReceita = Omit<Receita, 'id' | 'criado_em' | 'opinioes'>

export interface Receitas {
  lista: Receita[]
  aCarregar: boolean
  /** Cria ou edita; devolve o id. */
  guardar: (campos: CamposReceita, id?: string) => Promise<string>
  apagar: (id: string) => Promise<void>
  /** A minha opinião; null limpa ("tocar de novo limpa"). */
  opinar: (receitaId: string, valor: ValorOpiniao | null) => Promise<void>
}

// ---------------------------------------------------------------------------
// Bebé (secção 7.5)
// ---------------------------------------------------------------------------
export type Faixa = Tables<'bebe_atividade'>['faixa']
export type TipoRegisto = Tables<'bebe_registo'>['tipo']
export type Atividade = Pick<
  Tables<'bebe_atividade'>,
  'id' | 'faixa' | 'texto' | 'experimentada_em' | 'ordem'
>
export type Marco = Pick<Tables<'bebe_marco'>, 'id' | 'titulo' | 'data' | 'nota' | 'foto_path'>
export type Vacina = Pick<Tables<'bebe_vacina'>, 'id' | 'nome' | 'idade' | 'feita_em' | 'ordem'>
export type Registo = Pick<Tables<'bebe_registo'>, 'id' | 'tipo' | 'inicio' | 'fim' | 'nota'>

export interface Bebe {
  /** Data de nascimento (prevista até nascer). */
  nascimento: string | null
  nascido: boolean
  atividades: Atividade[]
  marcos: Marco[]
  vacinas: Vacina[]
  /** Registos do modo noite das últimas 24 h (e os que estão a decorrer). */
  registos: Registo[]
  aCarregar: boolean
  /** "Experimentámos · data"; null desfaz. */
  experimentar: (id: string, data: string | null) => Promise<void>
  adicionarAtividade: (faixa: Faixa, texto: string) => Promise<void>
  apagarAtividade: (id: string) => Promise<void>
  guardarMarco: (campos: Omit<Marco, 'id'>, id?: string) => Promise<void>
  apagarMarco: (id: string) => Promise<void>
  /** Regista que nasceu (o marco "Nasceu" faz isto). */
  definirNascimento: (data: string) => Promise<void>
  adicionarVacina: (nome: string, idade: string | null) => Promise<void>
  marcarVacina: (id: string, data: string | null) => Promise<void>
  apagarVacina: (id: string) => Promise<void>
  /** Mamada e sono começam a contar; a fralda fica registada logo. */
  comecar: (tipo: TipoRegisto) => Promise<void>
  parar: (id: string) => Promise<void>
  apagarRegisto: (id: string) => Promise<void>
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
  /** "Ingredientes para as compras": põe os ingredientes da receita na lista. */
  juntarIngredientes: (receitaId: string, ingredientes: string[]) => void
  /** Tocar outra vez: tira-os. */
  tirarIngredientes: (receitaId: string) => void
}
