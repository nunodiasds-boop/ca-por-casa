import { textoDestino } from '@/core/calendario/destino'
import {
  construirRegra,
  dataLocal,
  diaMes,
  janelaPorDefeito,
  textoPeriodicidade,
  textoQuem,
  type ChavePessoa,
  type DataLocal,
  type Modo,
  type Nomes,
  type Periodicidade,
  type Quem,
  type TipoItem,
} from '@/core/recorrencia'
import type { CamposItem, Item } from '@/core/dados/tipos'

/** Estado do formulário "Nova tarefa" (secção 7.1), tudo em texto para os campos. */
export interface Formulario {
  titulo: string
  tipo: TipoItem
  repete: Periodicidade
  rrule: string
  modo: Modo
  data: string
  hora: string
  duracao_min: string
  local: string
  quem: Quem
  janela_dias: number
  aparece_hoje: boolean
  essencial: boolean
  para_calendario: boolean
  notas: string
  valor: string
  mb_entidade: string
  mb_referencia: string
  link_pagamento: string
  debito_direto: boolean
  /** Etiquetas do item (ex.: 'bebe' nas consultas do bebé, secção 7.5). */
  etiquetas: string[]
  /** Fotografia da fatura (contas), caminho no bucket "fotos". */
  foto_fatura_path: string | null
}

export const ETIQUETA_BEBE = 'bebe'

export const JANELAS: { valor: number; rotulo: string }[] = [
  { valor: 0, rotulo: 'No dia' },
  { valor: 1, rotulo: '1 dia antes' },
  { valor: 2, rotulo: '2 dias antes' },
  { valor: 3, rotulo: '3 dias antes' },
  { valor: 7, rotulo: '1 semana antes' },
  { valor: 14, rotulo: '2 semanas antes' },
]

/** Por defeito vai para o calendário: contas, agendamentos e tarefas com dia marcado (secção 5.1). */
export function calendarioPorDefeito(tipo: TipoItem, repete: Periodicidade, modo: Modo) {
  if (tipo !== 'tarefa') return true
  return repete !== 'semanal' && modo === 'fixa'
}

export function deCampos(c: Partial<CamposItem>, hoje: DataLocal): Formulario {
  const tipo = c.tipo ?? 'tarefa'
  const repete = c.periodicidade ?? 'unica'
  const modo = c.modo ?? 'fixa'
  return {
    titulo: c.titulo ?? '',
    tipo,
    repete,
    rrule: c.rrule ?? '',
    modo,
    data: c.proxima_data ?? hoje,
    hora: c.hora?.slice(0, 5) ?? '',
    duracao_min: c.duracao_min ? String(c.duracao_min) : '',
    local: c.local ?? '',
    quem: c.quem ?? (tipo === 'agendamento' ? 'ambos' : 'qualquer'),
    janela_dias: c.janela_dias ?? janelaPorDefeito(repete),
    aparece_hoje: c.aparece_hoje ?? true,
    essencial: c.essencial ?? false,
    para_calendario: c.para_calendario ?? calendarioPorDefeito(tipo, repete, modo),
    notas: c.notas ?? '',
    valor: c.valor != null ? String(c.valor).replace('.', ',') : '',
    mb_entidade: c.mb_entidade ?? '',
    mb_referencia: c.mb_referencia ?? '',
    link_pagamento: c.link_pagamento ?? '',
    debito_direto: c.debito_direto ?? false,
    etiquetas: c.etiquetas ?? [],
    foto_fatura_path: c.foto_fatura_path ?? null,
  }
}

const RE_DATA = /^\d{4}-\d{2}-\d{2}$/

/** Mensagem do primeiro problema, ou null se está tudo bem. */
export function validar(f: Formulario): string | null {
  if (!f.titulo.trim()) return 'Escreve o quê.'
  if (!RE_DATA.test(f.data)) return 'Escolhe a data.'
  if (f.tipo === 'agendamento' && !/^\d{2}:\d{2}$/.test(f.hora)) return 'Escolhe a hora.'
  if (f.repete === 'personalizada' && !/^(RRULE:)?FREQ=/.test(f.rrule.trim()))
    return 'A regra personalizada tem de começar por FREQ=.'
  if (f.tipo === 'conta') {
    if (f.valor && !/^\d+([.,]\d{1,2})?$/.test(f.valor.trim()))
      return 'O valor tem de ser em euros, ex.: 32,50.'
    if (f.mb_entidade && !/^\d{5}$/.test(f.mb_entidade)) return 'A entidade MB tem 5 algarismos.'
    if (f.mb_referencia && !/^\d{9}$/.test(f.mb_referencia.replace(/\s/g, '')))
      return 'A referência MB tem 9 algarismos.'
  }
  return null
}

const vazio = (s: string) => (s.trim() === '' ? null : s.trim())

/** Campos para gravar. Ao editar, mantém a regra original se a periodicidade, o modo e a data não mudaram. */
export function paraCampos(f: Formulario, eu: ChavePessoa, original?: Item): CamposItem {
  const agendamento = f.tipo === 'agendamento'
  const conta = f.tipo === 'conta'
  const repete: Periodicidade = agendamento ? 'unica' : f.repete
  const data = dataLocal(f.data)

  let rrule: string | null = null
  if (repete === 'personalizada') rrule = f.rrule.trim().replace(/^RRULE:/, '')
  else if (repete !== 'unica') {
    const igual =
      original &&
      original.periodicidade === repete &&
      original.modo === f.modo &&
      original.proxima_data === f.data &&
      original.rrule
    rrule = igual ? original.rrule : construirRegra(repete, f.modo, data)
  }
  const dataMudou = !original || original.proxima_data !== f.data

  return {
    titulo: f.titulo.trim(),
    tipo: f.tipo,
    notas: vazio(f.notas),
    quem: f.quem,
    proximo_quem: f.quem === 'alternar' ? (original?.proximo_quem ?? eu) : null,
    essencial: f.essencial,
    periodicidade: repete,
    rrule,
    modo: repete === 'unica' ? 'fixa' : f.modo,
    janela_dias: agendamento ? 0 : f.janela_dias,
    proxima_data: data,
    adiado_para: dataMudou ? null : (original?.adiado_para ?? null),
    hora: agendamento ? f.hora : null,
    duracao_min: agendamento && f.duracao_min ? Number(f.duracao_min) : null,
    local: agendamento ? vazio(f.local) : null,
    aparece_hoje: f.aparece_hoje,
    valor: conta && f.valor.trim() ? Number(f.valor.trim().replace(',', '.')) : null,
    mb_entidade: conta ? vazio(f.mb_entidade) : null,
    mb_referencia: conta ? vazio(f.mb_referencia.replace(/\s/g, '')) : null,
    link_pagamento: conta ? vazio(f.link_pagamento) : null,
    debito_direto: conta && f.debito_direto,
    para_calendario: f.para_calendario,
    etiquetas: f.etiquetas,
    foto_fatura_path: conta ? f.foto_fatura_path : null,
  }
}

/** "Pagar água · mensal · aparece 3 dias antes · Rita · vai para Google · Rita" */
export function resumo(f: Formulario, nomes: Nomes): string {
  const titulo = f.titulo.trim() || 'Sem título'
  const quem = textoQuem({ quem: f.quem, proximo_quem: null }, nomes)
  const calendario = f.para_calendario
    ? `vai para ${textoDestino(f.quem)}`
    : 'não vai para o calendário'
  if (f.tipo === 'agendamento') {
    const quando = RE_DATA.test(f.data) ? diaMes(dataLocal(f.data)) : 'sem data'
    return [
      titulo,
      `${quando}${f.hora ? ` às ${f.hora.replace(':', 'h')}` : ''}`,
      quem,
      calendario,
    ].join(' · ')
  }
  const periodicidade =
    f.repete === 'unica' ? 'uma vez' : textoPeriodicidade(f.repete).toLowerCase()
  const janela = JANELAS.find((j) => j.valor === f.janela_dias)?.rotulo.toLowerCase() ?? ''
  const aparece = !f.aparece_hoje
    ? 'não aparece em Hoje'
    : f.janela_dias === 0
      ? 'aparece no dia'
      : `aparece ${janela}`
  return [titulo, periodicidade, aparece, quem, calendario].join(' · ')
}
