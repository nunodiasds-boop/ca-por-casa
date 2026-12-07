import { formatInTimeZone } from 'date-fns-tz'

/**
 * Datas do calendário de Lisboa, sem hora nem fuso: "AAAA-MM-DD".
 * Todas as contas de dias são feitas em UTC puro, por isso a mudança da hora
 * nunca faz um dia ter 23 ou 25 horas aqui.
 */
export type DataLocal = string & { readonly __dataLocal: unique symbol }

export const FUSO = 'Europe/Lisbon'

const RE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/

export function dataLocal(s: string): DataLocal {
  const m = RE_DATA.exec(s)
  if (!m) throw new Error(`Data inválida: ${s}`)
  const [a, me, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  if (me < 1 || me > 12 || d < 1 || d > ultimoDiaDoMes(a, me))
    throw new Error(`Data inválida: ${s}`)
  return s as DataLocal
}

export function partes(d: DataLocal): { ano: number; mes: number; dia: number } {
  const [a, m, di] = d.split('-').map(Number) as [number, number, number]
  return { ano: a, mes: m, dia: di }
}

export function deParts(ano: number, mes: number, dia: number): DataLocal {
  const p = (n: number, l = 2) => String(n).padStart(l, '0')
  return `${p(ano, 4)}-${p(mes)}-${p(dia)}` as DataLocal
}

export function ultimoDiaDoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate()
}

const DIA_MS = 86_400_000
const paraUtc = (d: DataLocal) => {
  const { ano, mes, dia } = partes(d)
  return Date.UTC(ano, mes - 1, dia)
}
const deUtc = (ms: number) => {
  const x = new Date(ms)
  return deParts(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate())
}

export const somarDias = (d: DataLocal, n: number): DataLocal => deUtc(paraUtc(d) + n * DIA_MS)

/** Dias de `a` até `b` (b − a). */
export const diasEntre = (a: DataLocal, b: DataLocal): number =>
  Math.round((paraUtc(b) - paraUtc(a)) / DIA_MS)

/** 1 = segunda … 7 = domingo (a semana começa à segunda). */
export function diaDaSemana(d: DataLocal): number {
  const w = new Date(paraUtc(d)).getUTCDay()
  return w === 0 ? 7 : w
}

/** Segunda-feira da semana de `d`. */
export const inicioDaSemana = (d: DataLocal): DataLocal => somarDias(d, 1 - diaDaSemana(d))

/**
 * Dia `dia` do mês, ou o último dia se o mês for mais curto (31 → 30, 28 ou 29).
 * `dia = -1` significa sempre o último dia.
 */
export function diaNoMes(ano: number, mes: number, dia: number): DataLocal {
  const ultimo = ultimoDiaDoMes(ano, mes)
  return deParts(ano, mes, dia === -1 ? ultimo : Math.min(dia, ultimo))
}

/** Soma meses mantendo o dia de referência (`diaRef`, por omissão o dia de `d`), com limite ao fim do mês. */
export function somarMeses(d: DataLocal, n: number, diaRef?: number): DataLocal {
  const { ano, mes, dia } = partes(d)
  const total = ano * 12 + (mes - 1) + n
  return diaNoMes(Math.floor(total / 12), (total % 12) + 1, diaRef ?? dia)
}

export const comparar = (a: DataLocal, b: DataLocal) => (a < b ? -1 : a > b ? 1 : 0)
export const maxData = (a: DataLocal, b: DataLocal) => (a >= b ? a : b)

/** O dia de hoje no calendário de Lisboa. */
export const hojeEmLisboa = (agora: Date = new Date()): DataLocal =>
  formatInTimeZone(agora, FUSO, 'yyyy-MM-dd') as DataLocal

/** Hora local de Lisboa "HH:mm" de um instante. */
export const horaEmLisboa = (instante: Date): string => formatInTimeZone(instante, FUSO, 'HH:mm')

/**
 * Converte data + hora de Lisboa num instante (dúvida 15):
 * - hora que não existe (último domingo de março, 01:00–01:59) → primeira hora válida a seguir (02:00);
 * - hora repetida (último domingo de outubro, 01:00–01:59) → a primeira das duas (ainda em hora de verão).
 */
export function instanteEmLisboa(data: DataLocal, hora: string): Date {
  const [h, m] = hora.split(':').map(Number) as [number, number]
  const { ano, mes, dia } = partes(data)
  const localComoUtc = Date.UTC(ano, mes - 1, dia, h, m)
  const alvo = `${data} ${hora.padStart(5, '0')}`
  // Lisboa é UTC+0 (inverno) ou UTC+1 (verão): o instante é local − 1 h ou local − 0 h.
  const candidatos = [localComoUtc - 3_600_000, localComoUtc]
    .map((ms) => new Date(ms))
    .filter((i) => formatInTimeZone(i, FUSO, 'yyyy-MM-dd HH:mm') === alvo)
  if (candidatos.length > 0) return candidatos[0]!
  return primeiraValidaDepois(alvo, localComoUtc)
}

function primeiraValidaDepois(alvo: string, localComoUtc: number): Date {
  // Hora inexistente: o menor instante cuja hora local já é posterior ao alvo (ex.: 01:30 → 02:00).
  for (let ms = localComoUtc - 3_600_000; ms <= localComoUtc + 3_600_000; ms += 60_000) {
    const i = new Date(ms)
    if (formatInTimeZone(i, FUSO, 'yyyy-MM-dd HH:mm') > alvo) return i
  }
  throw new Error(`Hora impossível em Lisboa: ${alvo}`)
}
