import {
  comparar,
  dataLocal,
  diasEntre,
  hojeEmLisboa,
  horaEmLisboa,
  maxData,
  somarDias,
  type DataLocal,
} from './datas'
import {
  avancarPeriodo,
  lerRegra,
  ocorrenciaDesde,
  proximaOcorrencia,
  type Periodicidade,
} from './regra'

export type TipoItem = 'tarefa' | 'conta' | 'agendamento'
export type Quem = 'nuno' | 'rita' | 'qualquer' | 'ambos' | 'alternar'
export type ChavePessoa = 'nuno' | 'rita'
export type Modo = 'fixa' | 'depois_feita'
export type Origem = 'app' | 'nfc' | 'debito_direto'
export type FiltroPessoa = 'todos' | ChavePessoa

/** Os campos de `item` de que o motor precisa (datas como vêm da base de dados: "AAAA-MM-DD"). */
export interface ItemMotor {
  tipo: TipoItem
  quem: Quem
  proximo_quem: ChavePessoa | null
  essencial: boolean
  periodicidade: Periodicidade
  rrule: string | null
  modo: Modo
  janela_dias: number
  data_inicio: string | null
  proxima_data: string | null
  adiado_para: string | null
  debito_direto: boolean
}

export interface PausaMotor {
  inicio: string
  fim: string
  ativa: boolean
}

export interface ConclusaoMotor {
  /** Chave de quem tratou; null no débito direto. */
  feita_por: ChavePessoa | null
  /** Instante ISO (timestamptz). */
  feita_em: string
  origem: Origem
  desfeita: boolean
  anterior_proxima_data: string | null
  anterior_adiado_para: string | null
  anterior_proximo_quem: ChavePessoa | null
}

/** Hora (Lisboa) a que o débito direto passa a tratado no dia de vencimento (dúvida 16). */
export const HORA_DEBITO_DIRETO = '06:00'

const d = (s: string | null): DataLocal | null => (s === null ? null : dataLocal(s))
export const outraPessoa = (p: ChavePessoa): ChavePessoa => (p === 'nuno' ? 'rita' : 'nuno')
const pausavel = (item: ItemMotor) => !item.essencial && item.tipo !== 'agendamento'
const ativas = (pausas: readonly PausaMotor[]) => pausas.filter((p) => p.ativa)

// ---------------------------------------------------------------------------
// Pausas (5.3)
// ---------------------------------------------------------------------------

/** Pausa ativa que cobre `hoje`, se houver (a que acaba mais tarde). */
export function pausaEmCurso<P extends PausaMotor>(
  pausas: readonly P[],
  hoje: DataLocal,
): P | null {
  const emCurso = pausas.filter((p) => p.ativa && p.inicio <= hoje && hoje <= p.fim)
  return emCurso.sort((a, b) => comparar(dataLocal(b.fim), dataLocal(a.fim)))[0] ?? null
}

/**
 * Data a mostrar deste ciclo: o adiamento, se houver, senão a próxima data.
 * Uma tarefa não essencial que venceu antes ou durante uma pausa já terminada passa para o dia
 * a seguir ao fim da pausa: fica "Hoje" nesse dia, sem acumular ciclos perdidos.
 */
export function dataEfetiva(
  item: ItemMotor,
  pausas: readonly PausaMotor[],
  hoje: DataLocal,
): DataLocal | null {
  let data = d(item.adiado_para) ?? d(item.proxima_data)
  if (data === null || !pausavel(item)) return data
  for (const p of ativas(pausas)) {
    const fim = dataLocal(p.fim)
    if (comparar(fim, hoje) < 0 && comparar(data, fim) <= 0) {
      data = maxData(data, somarDias(fim, 1))
    }
  }
  return data
}

// ---------------------------------------------------------------------------
// Estados (5.2)
// ---------------------------------------------------------------------------

export type Estado =
  | { estado: 'concluida' }
  | { estado: 'em_pausa'; data: DataLocal; ate: DataLocal }
  | { estado: 'escondida' | 'em_breve' | 'hoje' | 'atrasada'; data: DataLocal; dias: number }

/** `dias` = dias até à data (negativo se atrasada). */
export function estado(
  item: ItemMotor,
  hoje: DataLocal,
  pausas: readonly PausaMotor[] = [],
): Estado {
  const data = dataEfetiva(item, pausas, hoje)
  if (data === null) return { estado: 'concluida' }
  const pausa = pausavel(item) ? pausaEmCurso(pausas, hoje) : null
  if (pausa) return { estado: 'em_pausa', data, ate: dataLocal(pausa.fim) }
  const dias = diasEntre(hoje, data)
  if (dias < 0) return { estado: 'atrasada', data, dias }
  if (dias === 0) return { estado: 'hoje', data, dias }
  if (dias <= item.janela_dias) return { estado: 'em_breve', data, dias }
  return { estado: 'escondida', data, dias }
}

// ---------------------------------------------------------------------------
// Tratar e desfazer
// ---------------------------------------------------------------------------

export interface AlteracaoItem {
  proxima_data: DataLocal | null
  adiado_para: DataLocal | null
  proximo_quem: ChavePessoa | null
}

export interface ResultadoTratar {
  item: AlteracaoItem
  conclusao: Omit<ConclusaoMotor, 'desfeita'>
}

/** Próxima data do ciclo depois de tratar em `hoje`. */
export function proximaData(item: ItemMotor, hoje: DataLocal): DataLocal | null {
  if (item.periodicidade === 'unica' || item.rrule === null) return null
  const regra = lerRegra(item.rrule)
  const atual = d(item.proxima_data) ?? hoje
  const ancora = d(item.data_inicio) ?? atual
  let nova: DataLocal

  if (item.modo === 'depois_feita') {
    nova = avancarPeriodo(regra, hoje)
  } else {
    nova = proximaOcorrencia(regra, atual, ancora)
    // Dúvida 13: as contas seguem o calendário mesmo em atraso (cada fatura conta);
    // as tarefas saltam os ciclos perdidos para a primeira ocorrência depois de hoje.
    if (item.tipo !== 'conta' && comparar(nova, hoje) <= 0)
      nova = proximaOcorrencia(regra, hoje, ancora)
  }

  const inicio = d(item.data_inicio)
  if (inicio && comparar(nova, inicio) < 0) nova = ocorrenciaDesde(regra, inicio, ancora)
  return nova
}

/**
 * Trata o ciclo atual. `quem` é quem tratou (null no débito direto).
 * Devolve a alteração ao item e a conclusão com o estado anterior, para o Desfazer repor tudo.
 */
export function tratar(
  item: ItemMotor,
  { quem, agora, origem = 'app' }: { quem: ChavePessoa | null; agora: Date; origem?: Origem },
): ResultadoTratar {
  const hoje = hojeEmLisboa(agora)
  const proximoQuem =
    item.quem === 'alternar' ? outraPessoa(quem ?? item.proximo_quem ?? 'rita') : item.proximo_quem

  return {
    item: { proxima_data: proximaData(item, hoje), adiado_para: null, proximo_quem: proximoQuem },
    conclusao: {
      feita_por: origem === 'debito_direto' ? null : quem,
      feita_em: agora.toISOString(),
      origem,
      anterior_proxima_data: item.proxima_data,
      anterior_adiado_para: item.adiado_para,
      anterior_proximo_quem: item.proximo_quem,
    },
  }
}

/** Repõe o item exatamente como estava antes de tratar. */
export function desfazer(conclusao: ConclusaoMotor): AlteracaoItem {
  return {
    proxima_data: d(conclusao.anterior_proxima_data),
    adiado_para: d(conclusao.anterior_adiado_para),
    proximo_quem: conclusao.anterior_proximo_quem,
  }
}

/**
 * Adiar N dias: muda só este ciclo (`adiado_para`); `proxima_data` fica, por isso os ciclos
 * seguintes não mexem. Numa tarefa atrasada, conta a partir de hoje (adiar 1 dia = amanhã).
 */
export function adiar(item: ItemMotor, dias: number, hoje: DataLocal): { adiado_para: DataLocal } {
  const atual = d(item.adiado_para) ?? d(item.proxima_data) ?? hoje
  return { adiado_para: somarDias(maxData(atual, hoje), dias) }
}

// ---------------------------------------------------------------------------
// Débito direto (5.2, dúvida 16)
// ---------------------------------------------------------------------------

/**
 * A conta com débito direto passa sozinha a tratada no dia de vencimento, a partir das 06:00.
 * Se esse ciclo já foi tratado por débito e desfeito (o débito falhou), não volta a tratar.
 */
export function debitoDiretoPendente(
  item: ItemMotor,
  agora: Date,
  conclusoes: readonly ConclusaoMotor[] = [],
): boolean {
  if (item.tipo !== 'conta' || !item.debito_direto || item.proxima_data === null) return false
  const hoje = hojeEmLisboa(agora)
  const vence = dataLocal(item.proxima_data)
  const passou =
    comparar(vence, hoje) < 0 ||
    (comparar(vence, hoje) === 0 && horaEmLisboa(agora) >= HORA_DEBITO_DIRETO)
  if (!passou) return false
  return !conclusoes.some(
    (c) =>
      c.origem === 'debito_direto' && c.desfeita && c.anterior_proxima_data === item.proxima_data,
  )
}

// ---------------------------------------------------------------------------
// Última vez e "Tratado pelo Nuno às 9h"
// ---------------------------------------------------------------------------

const validasPorData = (conclusoes: readonly ConclusaoMotor[]) =>
  conclusoes
    .filter((c) => !c.desfeita)
    .sort((a, b) => Date.parse(b.feita_em) - Date.parse(a.feita_em))

/** Última conclusão que não foi desfeita. */
export const ultimaVez = (conclusoes: readonly ConclusaoMotor[]): ConclusaoMotor | null =>
  validasPorData(conclusoes)[0] ?? null

/** A última conclusão, se foi nas últimas 24 h (para coordenação). */
export function tratadoRecente(
  conclusoes: readonly ConclusaoMotor[],
  agora: Date,
): ConclusaoMotor | null {
  const ultima = ultimaVez(conclusoes)
  if (!ultima) return null
  const idade = agora.getTime() - Date.parse(ultima.feita_em)
  return idade >= 0 && idade < 24 * 3_600_000 ? ultima : null
}

// ---------------------------------------------------------------------------
// Filtro Nuno / Rita / Todos (secção 4, dúvida 17)
// ---------------------------------------------------------------------------

export function visivelPara(
  item: Pick<ItemMotor, 'quem' | 'proximo_quem'>,
  filtro: FiltroPessoa,
): boolean {
  if (filtro === 'todos') return true
  switch (item.quem) {
    case 'qualquer':
    case 'ambos':
      return true
    case 'alternar':
      return item.proximo_quem === filtro
    default:
      return item.quem === filtro
  }
}
