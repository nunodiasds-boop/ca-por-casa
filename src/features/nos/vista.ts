import {
  dataLocal,
  deParts,
  diaMes,
  diasEntre,
  partes,
  ultimoDiaDoMes,
  type DataLocal,
} from '@/core/recorrencia'

/** Próxima ocorrência anual de uma data especial (29 fev → 28 fev nos anos comuns). */
export function proximaDataEspecial(data: string, hoje: DataLocal): DataLocal {
  const { mes, dia } = partes(dataLocal(data))
  const h = partes(hoje)
  const em = (ano: number) => deParts(ano, mes, Math.min(dia, ultimoDiaDoMes(ano, mes)))
  const este = em(h.ano)
  return este >= hoje ? este : em(h.ano + 1)
}

/** "Hoje" · "Amanhã · 12 jun" · "12 jun · daqui a 30 dias" */
export function textoDataEspecial(proxima: DataLocal, hoje: DataLocal): string {
  const dias = diasEntre(hoje, proxima)
  if (dias === 0) return `Hoje · ${diaMes(proxima)}`
  if (dias === 1) return `Amanhã · ${diaMes(proxima)}`
  return `${diaMes(proxima)} · daqui a ${dias} dias`
}
