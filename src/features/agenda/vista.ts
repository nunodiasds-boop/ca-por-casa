import { categoriaDe, vaiParaCalendario, type Interruptores } from '@/core/calendario/regras'
import { textoDestino } from '@/core/calendario/destino'
import { somarDias, visivelPara, type DataLocal, type FiltroPessoa } from '@/core/recorrencia'
import type { Item } from '@/core/dados/tipos'

export interface LinhaAgenda {
  item: Item
  /** "Google · Nuno", "«Casa»"… ou null quando fica só na app. */
  destino: string | null
}

export interface DiaAgenda {
  data: DataLocal
  linhas: LinhaAgenda[]
}

/**
 * Semana da Agenda (secção 7.3): agendamentos, contas e tarefas com dia marcado, de segunda a
 * domingo, filtrados por pessoa, com o calendário de destino de cada item.
 */
export function semanaDaAgenda(
  itens: Item[],
  segunda: DataLocal,
  filtro: FiltroPessoa,
  int: Interruptores,
): DiaAgenda[] {
  const dias: DiaAgenda[] = Array.from({ length: 7 }, (_, i) => ({
    data: somarDias(segunda, i),
    linhas: [],
  }))
  const domingo = somarDias(segunda, 6)
  for (const item of itens) {
    if (item.arquivado || !visivelPara(item, filtro)) continue
    if (categoriaDe(item) === 'tarefas_dia_a_dia') continue
    const data = item.adiado_para ?? item.proxima_data
    if (!data || data < segunda || data > domingo) continue
    const dia = dias.find((d) => d.data === data)!
    dia.linhas.push({
      item,
      destino: vaiParaCalendario(item, int) ? textoDestino(item.quem) : null,
    })
  }
  for (const d of dias) {
    // Sem hora (dia inteiro) primeiro; depois pela hora; depois pelo título.
    d.linhas.sort(
      (a, b) =>
        (a.item.hora ?? '').localeCompare(b.item.hora ?? '') ||
        a.item.titulo.localeCompare(b.item.titulo, 'pt'),
    )
  }
  return dias
}

const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** "Segunda, 7 dez" */
export function nomeDoDia(d: DataLocal, i: number) {
  const [, m, dia] = d.split('-').map(Number) as [number, number, number]
  return `${DIAS[i]}, ${dia} ${MESES[m - 1]}`
}

/** "7–13 dez" ou "29 dez – 4 jan" */
export function textoSemana(segunda: DataLocal) {
  const domingo = somarDias(segunda, 6)
  const [, m1, d1] = segunda.split('-').map(Number) as [number, number, number]
  const [, m2, d2] = domingo.split('-').map(Number) as [number, number, number]
  return m1 === m2
    ? `${d1}–${d2} ${MESES[m2 - 1]}`
    : `${d1} ${MESES[m1 - 1]} – ${d2} ${MESES[m2 - 1]}`
}
