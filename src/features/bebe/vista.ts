import {
  comparar,
  dataLocal,
  diaMes,
  diasEntre,
  partes,
  somarDias,
  textoQuando,
  visivelPara,
  type DataLocal,
  type FiltroPessoa,
} from '@/core/recorrencia'
import type { Atividade, Faixa, Item, Marco, Registo, TipoRegisto } from '@/core/dados/tipos'
import { ETIQUETA_BEBE } from '@/features/tarefas/formulario'

/** Faixas etárias das atividades (secção 7.5). */
export const FAIXAS: { valor: Faixa; rotulo: string; desdeMeses: number }[] = [
  { valor: '0-3', rotulo: '0–3 meses', desdeMeses: 0 },
  { valor: '3-6', rotulo: '3–6 meses', desdeMeses: 3 },
  { valor: '6-9', rotulo: '6–9 meses', desdeMeses: 6 },
  { valor: '9-12', rotulo: '9–12 meses', desdeMeses: 9 },
]

export const rotuloFaixa = (f: Faixa) => FAIXAS.find((x) => x.valor === f)!.rotulo

/** Marcos sugeridos (podem acrescentar outros). */
export const MARCOS_SUGERIDOS = [
  'Nasceu',
  'Primeiro sorriso',
  'Segura a cabeça',
  'Rebolou',
  'Primeira papa',
] as const
export const MARCO_NASCEU = 'Nasceu'

/** Meses completos entre o nascimento e hoje (negativo antes de nascer). */
export function mesesDeIdade(nascimento: DataLocal, hoje: DataLocal): number {
  const n = partes(nascimento)
  const h = partes(hoje)
  let meses = (h.ano - n.ano) * 12 + (h.mes - n.mes)
  if (h.dia < n.dia) meses -= 1
  return meses
}

/** Faixa em que o bebé está hoje; antes de nascer, a primeira. */
export function faixaAtual(nascimento: DataLocal | null, hoje: DataLocal): Faixa {
  if (!nascimento) return '0-3'
  const m = mesesDeIdade(nascimento, hoje)
  return [...FAIXAS].reverse().find((f) => m >= f.desdeMeses)?.valor ?? '0-3'
}

/** A faixa seguinte aparece sozinha a partir da data de nascimento: vê-se a atual e as anteriores. */
export function faixasVisiveis(nascimento: DataLocal | null, hoje: DataLocal): Faixa[] {
  const atual = faixaAtual(nascimento, hoje)
  const i = FAIXAS.findIndex((f) => f.valor === atual)
  return FAIXAS.slice(0, i + 1).map((f) => f.valor)
}

/** "Nasce a 20 jan (previsto)" · "Nasceu hoje" · "12 dias" · "5 semanas" · "4 meses" */
export function textoIdade(nascimento: DataLocal | null, hoje: DataLocal): string {
  if (!nascimento) return 'Sem data de nascimento'
  const dias = diasEntre(nascimento, hoje)
  if (dias < 0) return `Nasce a ${diaMes(nascimento)} (previsto)`
  if (dias === 0) return 'Nasceu hoje'
  if (dias === 1) return '1 dia'
  if (dias < 28) return dias < 14 ? `${dias} dias` : `${Math.floor(dias / 7)} semanas`
  const meses = mesesDeIdade(nascimento, hoje)
  if (meses < 1) return `${Math.floor(dias / 7)} semanas`
  return meses === 1 ? '1 mês' : `${meses} meses`
}

/** Consultas do bebé: agendamentos com a etiqueta Bebé, por data. */
export function consultas(itens: Item[]) {
  return itens
    .filter(
      (i) =>
        i.tipo === 'agendamento' &&
        !i.arquivado &&
        i.proxima_data &&
        i.etiquetas.includes(ETIQUETA_BEBE),
    )
    .sort(
      (a, b) =>
        comparar(dataLocal(a.proxima_data!), dataLocal(b.proxima_data!)) ||
        (a.hora ?? '').localeCompare(b.hora ?? ''),
    )
}

export type AvisoBebe =
  | { tipo: 'atividades'; faixa: Faixa; texto: string }
  | { tipo: 'consulta'; itemId: string; texto: string; titulo: string }
  | { tipo: 'marco'; texto: string }

/** Dias à frente em que uma consulta conta como "próxima". */
export const DIAS_CONSULTA = 7

/**
 * Faixa do bebé na página Hoje (secção 4, ponto 4): só aparece quando há ação.
 * - atividades por experimentar da fase atual (depois de nascer);
 * - consulta nos próximos 7 dias (segue o filtro de pessoas);
 * - marco por registar: o nascimento, a partir da data prevista.
 */
export function avisosBebe(a: {
  nascimento: DataLocal | null
  atividades: Atividade[]
  marcos: Marco[]
  itens: Item[]
  hoje: DataLocal
  filtro: FiltroPessoa
}): AvisoBebe[] {
  const avisos: AvisoBebe[] = []
  const nasceu = !!a.nascimento && comparar(a.nascimento, a.hoje) <= 0

  if (nasceu) {
    const faixa = faixaAtual(a.nascimento, a.hoje)
    const porFazer = a.atividades.filter((x) => x.faixa === faixa && !x.experimentada_em).length
    if (porFazer > 0)
      avisos.push({
        tipo: 'atividades',
        faixa,
        texto: `${porFazer} ${porFazer === 1 ? 'atividade' : 'atividades'} para experimentar · ${rotuloFaixa(faixa)}`,
      })
  }

  const ate = somarDias(a.hoje, DIAS_CONSULTA)
  const proxima = consultas(a.itens).find((i) => {
    const d = dataLocal(i.adiado_para ?? i.proxima_data!)
    return comparar(d, a.hoje) >= 0 && comparar(d, ate) <= 0 && visivelPara(i, a.filtro)
  })
  if (proxima) {
    const d = dataLocal(proxima.adiado_para ?? proxima.proxima_data!)
    const hora = proxima.hora ? ` · ${proxima.hora.slice(0, 5)}` : ''
    avisos.push({
      tipo: 'consulta',
      itemId: proxima.id,
      titulo: proxima.titulo,
      texto: `${textoQuando(d, a.hoje)}${hora}`,
    })
  }

  if (nasceu && !a.marcos.some((m) => m.titulo === MARCO_NASCEU && m.data))
    avisos.push({ tipo: 'marco', texto: 'Registar o nascimento' })

  return avisos
}

// ---------------------------------------------------------------------------
// Modo noite
// ---------------------------------------------------------------------------
export const TIPOS_REGISTO: { valor: TipoRegisto; rotulo: string; conta: boolean }[] = [
  { valor: 'mamada', rotulo: 'Mamada', conta: true },
  { valor: 'fralda', rotulo: 'Fralda', conta: false },
  { valor: 'sono', rotulo: 'Sono', conta: true },
]

const DIA_MS = 86_400_000

/** Lista das últimas 24 h (e o que está a decorrer), mais recente primeiro. */
export function ultimas24h(registos: Registo[], agora: Date): Registo[] {
  const desde = agora.getTime() - DIA_MS
  return registos
    .filter((r) => !r.fim || new Date(r.inicio).getTime() >= desde)
    .sort((a, b) => b.inicio.localeCompare(a.inicio))
}

/** "0:42" · "12:05" · "1:02:09" (cronómetro) */
export function cronometro(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

/** "menos de 1 min" · "25 min" · "1 h 05 min" */
export function duracao(ms: number): string {
  const min = Math.round(ms / 60_000)
  if (min < 1) return 'menos de 1 min'
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`
}
