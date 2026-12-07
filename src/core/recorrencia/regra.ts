import { RRule } from 'rrule'
import {
  comparar,
  diaDaSemana,
  diaNoMes,
  diasEntre,
  inicioDaSemana,
  partes,
  somarDias,
  somarMeses,
  deParts,
  type DataLocal,
} from './datas'

export type Periodicidade =
  'unica' | 'semanal' | 'mensal' | 'trimestral' | 'semestral' | 'anual' | 'personalizada'

export type Frequencia = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'

/** Subconjunto de RFC 5545 que o motor trata diretamente. */
export interface Regra {
  freq: Frequencia
  intervalo: number
  /** 1 = segunda … 7 = domingo */
  diasSemana?: number[]
  /** 1–31, ou -1 = último dia do mês */
  diaMes?: number
  /** 1–12 */
  meses?: number[]
  /** Regra original, quando tem partes que só o `rrule` sabe tratar. */
  complexa?: string
}

const DIAS: Record<string, number> = { MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6, SU: 7 }
const SUPORTADAS = new Set(['FREQ', 'INTERVAL', 'BYDAY', 'BYMONTHDAY', 'BYMONTH', 'WKST'])

export function lerRegra(rrule: string): Regra {
  const partesRegra = Object.fromEntries(
    rrule
      .replace(/^RRULE:/, '')
      .split(';')
      .filter(Boolean)
      .map((p) => p.split('=') as [string, string]),
  )
  const freq = partesRegra.FREQ as Frequencia
  if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(freq)) {
    throw new Error(`Frequência não suportada: ${rrule}`)
  }
  const regra: Regra = { freq, intervalo: Number(partesRegra.INTERVAL ?? 1) }
  const complexa =
    Object.keys(partesRegra).some((k) => !SUPORTADAS.has(k)) ||
    /[+-]?\d(MO|TU|WE|TH|FR|SA|SU)/.test(partesRegra.BYDAY ?? '') ||
    (partesRegra.BYMONTHDAY ?? '').includes(',')
  if (complexa) return { ...regra, complexa: rrule.replace(/^RRULE:/, '') }

  if (partesRegra.BYDAY)
    regra.diasSemana = partesRegra.BYDAY.split(',').map((d: string) => DIAS[d]!)
  if (partesRegra.BYMONTHDAY) regra.diaMes = Number(partesRegra.BYMONTHDAY)
  if (partesRegra.BYMONTH)
    regra.meses = partesRegra.BYMONTH.split(',')
      .map(Number)
      .sort((a: number, b: number) => a - b)
  return regra
}

/** Regra por defeito de cada periodicidade (o formulário acrescenta dia e meses). */
export const REGRA_POR_DEFEITO: Record<
  Exclude<Periodicidade, 'unica' | 'personalizada'>,
  string
> = {
  semanal: 'FREQ=WEEKLY',
  mensal: 'FREQ=MONTHLY',
  trimestral: 'FREQ=MONTHLY;INTERVAL=3',
  semestral: 'FREQ=MONTHLY;INTERVAL=6',
  anual: 'FREQ=YEARLY',
}

/** Janela de aviso por defeito, em dias (secção 5.1). */
export function janelaPorDefeito(p: Periodicidade): number {
  switch (p) {
    case 'semanal':
      return 1
    case 'mensal':
      return 3
    case 'trimestral':
      return 7
    case 'semestral':
    case 'anual':
      return 14
    default:
      return 0
  }
}

const indiceMes = (d: DataLocal) => {
  const { ano, mes } = partes(d)
  return ano * 12 + (mes - 1)
}
const modulo = (a: number, n: number) => ((a % n) + n) % n

/**
 * Primeira ocorrência estritamente depois de `depoisDe`.
 * `ancora` fixa o ritmo (semana, mês ou ano de partida) e o dia quando a regra não o indica.
 */
export function proximaOcorrencia(regra: Regra, depoisDe: DataLocal, ancora: DataLocal): DataLocal {
  if (regra.complexa) return proximaComRRule(regra.complexa, depoisDe, ancora)
  const n = Math.max(1, regra.intervalo)

  switch (regra.freq) {
    case 'DAILY': {
      const passos = Math.floor(diasEntre(ancora, depoisDe) / n) + 1
      return somarDias(ancora, Math.max(0, passos) * n)
    }
    case 'WEEKLY': {
      const dias = regra.diasSemana ?? [diaDaSemana(ancora)]
      const semanaAncora = inicioDaSemana(ancora)
      for (let i = 1; i <= 7 * n + 7; i++) {
        const c = somarDias(depoisDe, i)
        const semanas = diasEntre(semanaAncora, inicioDaSemana(c)) / 7
        if (dias.includes(diaDaSemana(c)) && modulo(semanas, n) === 0) return c
      }
      break
    }
    case 'MONTHLY': {
      const dia = regra.diaMes ?? partes(ancora).dia
      const base = indiceMes(ancora)
      for (let m = indiceMes(depoisDe); m <= indiceMes(depoisDe) + 12 * n + 1; m++) {
        if (modulo(m - base, n) !== 0) continue
        const c = diaNoMes(Math.floor(m / 12), (m % 12) + 1, dia)
        if (comparar(c, depoisDe) > 0) return c
      }
      break
    }
    case 'YEARLY': {
      const { ano: anoAncora, mes: mesAncora, dia: diaAncora } = partes(ancora)
      const meses = regra.meses ?? [mesAncora]
      const dia = regra.diaMes ?? diaAncora
      const anoInicio = partes(depoisDe).ano
      for (let a = anoInicio; a <= anoInicio + n + 1; a++) {
        if (modulo(a - anoAncora, n) !== 0) continue
        for (const m of meses) {
          const c = diaNoMes(a, m, dia)
          if (comparar(c, depoisDe) > 0) return c
        }
      }
      break
    }
  }
  throw new Error(`Sem próxima ocorrência para ${JSON.stringify(regra)}`)
}

/** Primeira ocorrência em `desde` ou depois. */
export const ocorrenciaDesde = (regra: Regra, desde: DataLocal, ancora: DataLocal) =>
  proximaOcorrencia(regra, somarDias(desde, -1), ancora)

/** Modo "depois de feita": conta um período a partir do dia em que foi tratada. */
export function avancarPeriodo(regra: Regra, desde: DataLocal): DataLocal {
  const n = Math.max(1, regra.intervalo)
  switch (regra.freq) {
    case 'DAILY':
      return somarDias(desde, n)
    case 'WEEKLY':
      return somarDias(desde, 7 * n)
    case 'MONTHLY':
      return somarMeses(desde, n)
    case 'YEARLY':
      return somarMeses(desde, 12 * n)
  }
}

function proximaComRRule(regra: string, depoisDe: DataLocal, ancora: DataLocal): DataLocal {
  // O rrule trabalha em UTC; datas à meia-noite UTC representam dias de calendário.
  const { ano, mes, dia } = partes(ancora)
  const r = new RRule({
    ...RRule.parseString(regra),
    dtstart: new Date(Date.UTC(ano, mes - 1, dia)),
  })
  const d = partes(depoisDe)
  const proxima = r.after(new Date(Date.UTC(d.ano, d.mes - 1, d.dia, 23, 59)), false)
  if (!proxima) throw new Error(`Sem próxima ocorrência para ${regra}`)
  return deParts(proxima.getUTCFullYear(), proxima.getUTCMonth() + 1, proxima.getUTCDate())
}

const SIGLAS_DIA = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']

/**
 * RRULE de uma periodicidade a partir da data do primeiro ciclo.
 * - "Data fixa": o dia (da semana, do mês, ou dia e mês no anual) fica fixo na regra.
 * - "Depois de feita": só a frequência; a próxima data conta a partir do dia em que foi tratada.
 */
export function construirRegra(
  periodicidade: Exclude<Periodicidade, 'unica' | 'personalizada'>,
  modo: 'fixa' | 'depois_feita',
  data: DataLocal,
): string {
  const base = REGRA_POR_DEFEITO[periodicidade]
  if (modo === 'depois_feita') return base
  const { mes, dia } = partes(data)
  switch (periodicidade) {
    case 'semanal':
      return `${base};BYDAY=${SIGLAS_DIA[diaDaSemana(data) - 1]}`
    case 'anual':
      return `${base};BYMONTH=${mes};BYMONTHDAY=${dia}`
    default:
      return `${base};BYMONTHDAY=${dia}`
  }
}
