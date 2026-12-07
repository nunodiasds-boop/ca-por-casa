import {
  diaDaSemana,
  diaNoMes,
  inicioDaSemana,
  partes,
  somarDias,
  somarMeses,
  comparar,
  type DataLocal,
} from '../recorrencia/datas'
import {
  avancarPeriodo,
  construirRegra,
  lerRegra,
  janelaPorDefeito,
  type Periodicidade,
} from '../recorrencia/regra'
import type { ChavePessoa, Modo, Quem, TipoItem } from '../recorrencia/motor'
import { textoDestino } from '../calendario/destino'

/** O que a escrita livre percebeu de uma frase (secção 6). */
export interface Interpretacao {
  titulo: string
  tipo: TipoItem
  periodicidade: Periodicidade
  rrule: string | null
  modo: Modo
  janela_dias: number
  proxima_data: DataLocal
  /** "HH:mm" (Lisboa) */
  hora: string | null
  quem: Quem
  /** Calendário de destino: "Google · Nuno", "Google · Rita" ou "«Casa»". */
  destino: string
  para_calendario: boolean
  /** Reconheceu uma data (dia, dia da semana, hoje, amanhã…). */
  temData: boolean
  temPeriodicidade: boolean
}

export interface Contexto {
  hoje: DataLocal
  /** Quem está a escrever: "eu" é esta pessoa. */
  eu: ChavePessoa
}

// Limites de palavra que funcionam com acentos.
const re = (src: string) => new RegExp(`(?<![\\p{L}\\d])(?:${src})(?![\\p{L}\\d])`, 'iu')

const DIAS: [RegExp, number][] = [
  [/^segunda/i, 1],
  [/^ter[çc]a/i, 2],
  [/^quarta/i, 3],
  [/^quinta/i, 4],
  [/^sexta/i, 5],
  [/^s[áa]bado/i, 6],
  [/^domingo/i, 7],
]
const NOME_DIA = 'segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo'
const numeroDia = (s: string) => DIAS.find(([r]) => r.test(s))![1]

const NUMEROS: Record<string, number> = { dois: 2, duas: 2, três: 3, tres: 3, quatro: 4, seis: 6 }
const numero = (s: string) => NUMEROS[s.toLowerCase()] ?? Number(s)

type Freq = { periodicidade: Periodicidade; rrule: string }

const PERIODICIDADES: [RegExp, Exclude<Periodicidade, 'unica' | 'personalizada'>][] = [
  [re('todas as semanas|toda a semana|semanalmente|semanal'), 'semanal'],
  [re('todos os meses|todo o m[êe]s|mensalmente|mensal'), 'mensal'],
  [re('trimestralmente|trimestral'), 'trimestral'],
  [re('semestralmente|semestral'), 'semestral'],
  [re('todos os anos|uma vez por ano|anualmente|anual'), 'anual'],
]

const UNIDADES: Record<string, 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'> = {
  dia: 'DAILY',
  semana: 'WEEKLY',
  mes: 'MONTHLY',
  mês: 'MONTHLY',
  ano: 'YEARLY',
}

/** "de N em N meses" e afins. */
function deNemN(n: number, unidade: string): Freq {
  const freq = UNIDADES[unidade.toLowerCase().replace(/e?s$/, '')] ?? 'MONTHLY'
  if (freq === 'MONTHLY' && n === 3)
    return { periodicidade: 'trimestral', rrule: 'FREQ=MONTHLY;INTERVAL=3' }
  if (freq === 'MONTHLY' && n === 6)
    return { periodicidade: 'semestral', rrule: 'FREQ=MONTHLY;INTERVAL=6' }
  if (freq === 'MONTHLY' && n === 12) return { periodicidade: 'anual', rrule: 'FREQ=YEARLY' }
  if (n === 1 && freq === 'WEEKLY') return { periodicidade: 'semanal', rrule: 'FREQ=WEEKLY' }
  if (n === 1 && freq === 'MONTHLY') return { periodicidade: 'mensal', rrule: 'FREQ=MONTHLY' }
  if (n === 1 && freq === 'YEARLY') return { periodicidade: 'anual', rrule: 'FREQ=YEARLY' }
  return {
    periodicidade: 'personalizada',
    rrule: n === 1 ? `FREQ=${freq}` : `FREQ=${freq};INTERVAL=${n}`,
  }
}

const CONTA = /^\s*(?:pagar|conta|fatura)(?![\p{L}\d])/iu
const AGENDAMENTO = re('dentista|consulta|m[ée]dic[oa]|reuni[ãa]o|jantar|almo[çc]o|aula')
const PREP = '(?:na|no|nas|nos|à|a|ao|em|para|pela|pelo|esta|este|de)\\s+'

/** Palavras que não devem ficar soltas no fim (ou no início) do título. */
const SOLTAS = /^(?:na|no|nas|nos|à|às|a|ao|o|os|as|em|para|de|do|da|e|pela|pelo|com)$/i

/**
 * Interpreta uma frase em português de Portugal. Puro e síncrono: corre a cada tecla.
 * O título é o texto até à primeira vírgula, sem as expressões reconhecidas.
 */
export function interpretar(texto: string, { hoje, eu }: Contexto): Interpretacao {
  const completo = texto.trim()
  const virgula = completo.indexOf(',')
  const fimTitulo = virgula === -1 ? completo.length : virgula
  const removidos: [number, number][] = []

  /** Procura `r` no texto todo; se o encontrar no título, marca-o para sair do título. */
  const procurar = (r: RegExp): RegExpExecArray | null => {
    const m = r.exec(completo)
    if (m && m.index < fimTitulo)
      removidos.push([m.index, Math.min(m.index + m[0].length, fimTitulo)])
    return m
  }

  // Tipo
  const ehConta = CONTA.test(completo)
  const ehAgendamentoPalavra = !ehConta && AGENDAMENTO.test(completo)

  // Periodicidade
  let freq: Freq | null = null
  const semanalDia = procurar(re(`(?:todas as|às|aos) (${NOME_DIA})s?(?:-feiras)?`))
  const dn = procurar(
    re(
      'de (\\d+|dois|duas|tr[êe]s|quatro|seis) em (?:\\d+|dois|duas|tr[êe]s|quatro|seis) (dias|semanas|meses|anos)',
    ),
  )
  const diario = procurar(re('todos os dias|diariamente'))
  if (semanalDia) freq = { periodicidade: 'semanal', rrule: 'FREQ=WEEKLY' }
  else if (dn) freq = deNemN(numero(dn[1]!), dn[2]!)
  else if (diario) freq = { periodicidade: 'personalizada', rrule: 'FREQ=DAILY' }
  for (const [r, p] of PERIODICIDADES) {
    if (procurar(r) && !freq)
      freq = { periodicidade: p, rrule: construirRegra(p, 'depois_feita', hoje) }
  }

  // Datas
  let data: DataLocal | null = null
  let diaMesFixo: number | null = null
  let diaSemanaFixo: number | null = semanalDia ? numeroDia(semanalDia[1]!) : null

  const dm = procurar(re(`(?:${PREP})?dia (\\d{1,2})`))
  if (dm && Number(dm[1]) >= 1 && Number(dm[1]) <= 31) {
    diaMesFixo = Number(dm[1])
    const { ano, mes } = partes(hoje)
    data = diaNoMes(ano, mes, diaMesFixo)
    if (comparar(data, hoje) < 0) {
      const seguinte = somarMeses(hoje, 1)
      data = diaNoMes(partes(seguinte).ano, partes(seguinte).mes, diaMesFixo)
    }
  }
  if (!semanalDia) {
    const ds = procurar(re(`(?:${PREP})?(?:pr[óo]xima |pr[óo]ximo )?(${NOME_DIA})(?:-feira)?`))
    if (ds) diaSemanaFixo = numeroDia(ds[1]!)
  }
  if (diaSemanaFixo !== null && data === null) {
    const falta = (diaSemanaFixo - diaDaSemana(hoje) + 7) % 7 || 7
    data = somarDias(hoje, falta)
  }
  if (procurar(re(`(?:${PREP})?amanh[ãa]`)) && data === null) data = somarDias(hoje, 1)
  if (procurar(re(`(?:${PREP})?(?:a )?pr[óo]xima semana|para a semana`)) && data === null)
    data = somarDias(inicioDaSemana(hoje), 7)
  if (procurar(re(`(?:${PREP})?hoje`)) && data === null) data = hoje
  const temData = data !== null

  // Hora
  let hora: string | null = null
  const h =
    procurar(re('(?:[àa]s|pelas|à|a) (\\d{1,2})(?:h(\\d{2})?|:(\\d{2}))')) ??
    procurar(re('(\\d{1,2})(?:h(\\d{2})?|:(\\d{2}))'))
  if (h) {
    const hh = Number(h[1])
    const mm = Number(h[2] ?? h[3] ?? 0)
    if (hh <= 23 && mm <= 59) hora = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
  }

  const tipo: TipoItem = ehConta ? 'conta' : ehAgendamentoPalavra || hora ? 'agendamento' : 'tarefa'

  // Pessoa
  let quem: Quem = tipo === 'agendamento' ? 'ambos' : 'qualquer'
  const p = procurar(re('(?:(?:d[ao]|para [ao]|[ao]) )?(rita|nuno|ela|ele|eu)'))
  if (p) {
    const w = p[1]!.toLowerCase()
    quem = w === 'eu' ? eu : w === 'rita' || w === 'ela' ? 'rita' : 'nuno'
  }

  // Recorrência e próxima data
  let periodicidade: Periodicidade = 'unica'
  let rrule: string | null = null
  let modo: Modo = 'fixa'
  if (freq && tipo !== 'agendamento') {
    periodicidade = freq.periodicidade
    const comDia = diaMesFixo !== null || diaSemanaFixo !== null
    if (comDia || tipo === 'conta') {
      modo = 'fixa'
      data ??= avancarPeriodo(lerRegra(freq.rrule), hoje)
      rrule =
        freq.periodicidade === 'personalizada' || freq.periodicidade === 'unica'
          ? freq.rrule
          : construirRegra(freq.periodicidade, 'fixa', data)
    } else {
      modo = 'depois_feita'
      rrule = freq.rrule
      // Sem data: conta-se a partir de hoje, como se tivesse sido feita agora.
      data = avancarPeriodo(lerRegra(freq.rrule), hoje)
    }
  }
  data ??= hoje

  const diaADia = periodicidade === 'semanal' || rrule?.startsWith('FREQ=DAILY') === true
  const para_calendario = tipo !== 'tarefa' || !diaADia

  return {
    titulo: titulo(completo.slice(0, fimTitulo), removidos),
    tipo,
    periodicidade,
    rrule,
    modo,
    janela_dias: tipo === 'agendamento' ? 0 : janelaPorDefeito(periodicidade),
    proxima_data: data,
    hora: tipo === 'agendamento' ? hora : null,
    quem,
    destino: textoDestino(quem),
    para_calendario,
    temData,
    temPeriodicidade: freq !== null,
  }
}

function titulo(segmento: string, removidos: [number, number][]): string {
  // Máscara: os intervalos podem sobrepor-se.
  const fora = new Array<boolean>(segmento.length).fill(false)
  for (const [a, b] of removidos) fora.fill(true, a, b)
  const t = [...segmento].map((c, i) => (fora[i] ? ' ' : c)).join('')
  const palavras = t.split(/\s+/).filter(Boolean)
  while (palavras.length > 1 && SOLTAS.test(palavras.at(-1)!)) palavras.pop()
  while (palavras.length > 1 && /^e$/i.test(palavras[0]!)) palavras.shift()
  const r = palavras.join(' ')
  return r.charAt(0).toUpperCase() + r.slice(1)
}
