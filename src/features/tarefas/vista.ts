import {
  dataLocal,
  diasEntre,
  estado,
  inicioDaSemana,
  somarDias,
  textoEmPausa,
  textoQuando,
  visivelPara,
  type DataLocal,
  type Estado,
  type FiltroPessoa,
} from '@/core/recorrencia'
import type { QuemAvatar } from '@/components/Avatar'
import type { Conclusao, Item, Pausa } from '@/core/dados/tipos'

export interface Linha {
  item: Item
  est: Estado
  conclusoes: Conclusao[]
}

export function avatarDe(item: Pick<Item, 'quem' | 'proximo_quem'>): QuemAvatar {
  if (item.quem === 'alternar') return item.proximo_quem ?? 'ambos'
  if (item.quem === 'nuno' || item.quem === 'rita') return item.quem
  return 'ambos'
}

/** Itens visíveis para o filtro, com o estado do motor e as conclusões de cada um. */
export function calcularLinhas(
  itens: Item[],
  conclusoes: Conclusao[],
  pausas: Pausa[],
  hoje: DataLocal,
  filtro: FiltroPessoa,
): Linha[] {
  const porItem = new Map<string, Conclusao[]>()
  for (const c of conclusoes) porItem.set(c.item_id, [...(porItem.get(c.item_id) ?? []), c])
  return itens
    .filter((i) => !i.arquivado && visivelPara(i, filtro))
    .map((item) => ({
      item,
      est: estado(item, hoje, pausas),
      conclusoes: porItem.get(item.id) ?? [],
    }))
}

const dataDe = (l: Linha) => ('data' in l.est ? l.est.data : '9999-12-31')
export const porData = (a: Linha, b: Linha) =>
  dataDe(a) < dataDe(b)
    ? -1
    : dataDe(a) > dataDe(b)
      ? 1
      : a.item.titulo.localeCompare(b.item.titulo, 'pt')

/** "Para hoje": atrasadas primeiro (as mais antigas no topo), depois as de hoje. */
export const paraHoje = (linhas: Linha[]) =>
  linhas
    .filter(
      (l) =>
        l.item.tipo !== 'agendamento' &&
        l.item.aparece_hoje &&
        (l.est.estado === 'atrasada' || l.est.estado === 'hoje'),
    )
    .sort(porData)

export const emBreve = (linhas: Linha[]) =>
  linhas
    .filter(
      (l) => l.item.tipo !== 'agendamento' && l.item.aparece_hoje && l.est.estado === 'em_breve',
    )
    .sort(porData)

/** Agendamentos dos próximos 7 dias (os de hoje só até à hora de fim). */
export function agendadosDaSemana(linhas: Linha[], hoje: DataLocal, horaAgora: string) {
  return linhas
    .filter((l) => {
      if (l.item.tipo !== 'agendamento' || !l.item.proxima_data) return false
      const dias = diasEntre(hoje, dataLocal(l.item.proxima_data))
      if (dias < 0 || dias > 6) return false
      return dias > 0 || !l.item.hora || l.item.hora.slice(0, 5) >= horaAgora
    })
    .sort((a, b) =>
      `${a.item.proxima_data}${a.item.hora ?? ''}`.localeCompare(
        `${b.item.proxima_data}${b.item.hora ?? ''}`,
      ),
    )
}

/** Contas por tratar até domingo desta semana (inclui as atrasadas). */
export const contasDaSemana = (linhas: Linha[], hoje: DataLocal) => {
  const domingo = somarDias(inicioDaSemana(hoje), 6)
  return linhas.filter(
    (l) =>
      l.item.tipo === 'conta' &&
      'data' in l.est &&
      l.est.estado !== 'em_pausa' &&
      l.est.data <= domingo,
  )
}

/** "hoje", "há 3 dias", "Em pausa até 20 jan", "concluída" */
export function textoEstado(est: Estado, hoje: DataLocal) {
  if (est.estado === 'concluida') return 'concluída'
  if (est.estado === 'em_pausa') return textoEmPausa(est.ate)
  return textoQuando(est.data, hoje)
}

/** "15h", "9h30" a partir de "15:00:00" */
export const horaBonita = (hora: string) => {
  const [h, m] = hora.split(':') as [string, string]
  return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`
}
