import { formatInTimeZone } from 'date-fns-tz'
import { diaDaSemana, diasEntre, FUSO, partes, type DataLocal } from './datas'
import type { ChavePessoa, ConclusaoMotor, ItemMotor } from './motor'
import type { Periodicidade } from './regra'

export type Nomes = Record<ChavePessoa, string>

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const DIAS_SEMANA = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo']

/** "6 dez" */
export const diaMes = (d: DataLocal): string => {
  const { mes, dia } = partes(d)
  return `${dia} ${MESES[mes - 1]}`
}

/** "pelo Nuno" / "pela Rita" */
const pela = (chave: ChavePessoa, nomes: Nomes) =>
  `${chave === 'rita' ? 'pela' : 'pelo'} ${nomes[chave]}`

/** "9h", "9h30", "0h05" (hora de Lisboa) */
export function horaCurta(instante: Date): string {
  const [h, m] = formatInTimeZone(instante, FUSO, 'H:mm').split(':') as [string, string]
  return m === '00' ? `${h}h` : `${h}h${m}`
}

/** "Tratado pelo Nuno às 9h" · "Tratado pela Rita às 21h30" · "Tratado por débito direto às 6h" */
export function textoTratado(
  c: Pick<ConclusaoMotor, 'feita_por' | 'feita_em' | 'origem'>,
  nomes: Nomes,
): string {
  const quem = c.feita_por ? pela(c.feita_por, nomes) : 'por débito direto'
  return `Tratado ${quem} às ${horaCurta(new Date(c.feita_em))}`
}

/** "Última vez: 6 dez · Nuno" · "Última vez: 6 dez · Débito direto" · "Ainda não foi tratada" */
export function textoUltimaVez(
  c: Pick<ConclusaoMotor, 'feita_por' | 'feita_em'> | null,
  nomes: Nomes,
): string {
  if (!c) return 'Ainda não foi tratada'
  const data = formatInTimeZone(new Date(c.feita_em), FUSO, 'yyyy-MM-dd') as DataLocal
  return `Última vez: ${diaMes(data)} · ${c.feita_por ? nomes[c.feita_por] : 'Débito direto'}`
}

/** "Nuno" · "Rita" · "Qualquer um" · "Os dois" · "Alterna · Rita" */
export function textoQuem(item: Pick<ItemMotor, 'quem' | 'proximo_quem'>, nomes: Nomes): string {
  switch (item.quem) {
    case 'qualquer':
      return 'Qualquer um'
    case 'ambos':
      return 'Os dois'
    case 'alternar':
      return item.proximo_quem ? `Alterna · ${nomes[item.proximo_quem]}` : 'Alterna'
    default:
      return nomes[item.quem]
  }
}

const PERIODICIDADE: Record<Periodicidade, string> = {
  unica: 'Uma vez',
  semanal: 'Semanal',
  mensal: 'Mensal',
  trimestral: 'Trimestral',
  semestral: 'Semestral',
  anual: 'Anual',
  personalizada: 'Personalizada',
}
export const textoPeriodicidade = (p: Periodicidade) => PERIODICIDADE[p]

/**
 * Quando, relativo a hoje: "há 3 dias", "ontem", "hoje", "amanhã", "sexta" (até 6 dias),
 * "6 jan" (mais longe).
 */
export function textoQuando(data: DataLocal, hoje: DataLocal): string {
  const dias = diasEntre(hoje, data)
  if (dias < -1) return `há ${-dias} dias`
  if (dias === -1) return 'ontem'
  if (dias === 0) return 'hoje'
  if (dias === 1) return 'amanhã'
  if (dias <= 6) return DIAS_SEMANA[diaDaSemana(data) - 1]!
  return diaMes(data)
}

/** "Em pausa até 20 jan" */
export const textoEmPausa = (ate: DataLocal) => `Em pausa até ${diaMes(ate)}`
