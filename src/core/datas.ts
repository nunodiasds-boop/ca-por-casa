import { format } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import { pt } from 'date-fns/locale'

export const FUSO = 'Europe/Lisbon'

/** "Agora" no fuso de Lisboa (Date cujos campos locais são os de Lisboa). */
export const agoraLisboa = (agora: Date = new Date()) => toZonedTime(agora, FUSO)

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "Segunda, 7 de dezembro" */
export function dataPorExtenso(agora: Date = new Date()): string {
  const d = agoraLisboa(agora)
  const diaSemana = format(d, 'EEEE', { locale: pt }).replace('-feira', '')
  return `${maiuscula(diaSemana)}, ${format(d, "d 'de' MMMM", { locale: pt })}`
}

/** "Bom dia" até às 12h59, "Boa tarde" a partir das 13h, "Boa noite" a partir das 20h. */
export function saudacao(agora: Date = new Date()): string {
  const h = agoraLisboa(agora).getHours()
  if (h >= 20) return 'Boa noite'
  if (h >= 13) return 'Boa tarde'
  return 'Bom dia'
}

/** DD/MM */
export const ddmm = (d: Date) => format(agoraLisboa(d), 'dd/MM')
