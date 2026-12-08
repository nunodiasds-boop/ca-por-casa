// Regras do calendário (secção 8), sem dependências: usadas pelas Edge Functions (Deno)
// e testadas com Vitest (calendario.test.ts).

export type Destino = 'nuno' | 'rita' | 'casa'
export type Quem = 'nuno' | 'rita' | 'qualquer' | 'ambos' | 'alternar'
export type Categoria = 'agendamentos' | 'contas' | 'tarefas_com_dia' | 'tarefas_dia_a_dia'

export interface Interruptores {
  casa: boolean
  agendamentos: boolean
  contas: boolean
  tarefas_com_dia: boolean
  tarefas_dia_a_dia: boolean
  ferias: boolean
}

export const INTERRUPTORES_POR_DEFEITO: Interruptores = {
  casa: true,
  agendamentos: true,
  contas: true,
  tarefas_com_dia: true,
  tarefas_dia_a_dia: false,
  ferias: true,
}

/** Os campos de item que interessam ao calendário. */
export interface ItemCal {
  id: string
  tipo: 'tarefa' | 'conta' | 'agendamento'
  titulo: string
  notas: string | null
  local: string | null
  quem: Quem
  periodicidade: string
  modo: 'fixa' | 'depois_feita'
  proxima_data: string | null
  adiado_para: string | null
  hora: string | null
  duracao_min: number | null
  para_calendario: boolean
  arquivado: boolean
  mb_entidade: string | null
  mb_referencia: string | null
  debito_direto: boolean
  google_event_id: string | null
  calendar_id: string | null
}

export const FUSO = 'Europe/Lisbon'

/** Regra de destino: Nuno → Google do Nuno; Rita → da Rita; ambos / qualquer um / alternar → «Casa». */
export const destinoDe = (quem: Quem): Destino =>
  quem === 'nuno' || quem === 'rita' ? quem : 'casa'

/**
 * Tarefas do dia a dia = semanais e as que contam "depois de feita" (as que por defeito
 * não vão para o calendário, ver calendarioPorDefeito no formulário).
 */
export function categoriaDe(item: Pick<ItemCal, 'tipo' | 'periodicidade' | 'modo'>): Categoria {
  if (item.tipo === 'agendamento') return 'agendamentos'
  if (item.tipo === 'conta') return 'contas'
  return item.periodicidade === 'semanal' || item.modo === 'depois_feita'
    ? 'tarefas_dia_a_dia'
    : 'tarefas_com_dia'
}

/** Data efetiva da ocorrência visível (a próxima): adiada, se houver. */
export const dataDoEvento = (item: Pick<ItemCal, 'proxima_data' | 'adiado_para'>) =>
  item.adiado_para ?? item.proxima_data

/**
 * Vai para o calendário? O interruptor da categoria manda; com ele ligado, cada item segue
 * o seu "Vai para o calendário" (as tarefas do dia a dia vão todas quando o interruptor
 * está ligado, porque por defeito vêm com ele desligado).
 */
export function vaiParaCalendario(item: ItemCal, int: Interruptores): boolean {
  if (item.arquivado || !dataDoEvento(item)) return false
  if (destinoDe(item.quem) === 'casa' && !int.casa) return false
  const cat = categoriaDe(item)
  if (!int[cat]) return false
  return cat === 'tarefas_dia_a_dia' || item.para_calendario
}

/** Id de evento estável por item (base32hex: 0-9 a-v). Repetir a criação não duplica. */
export const idDoEvento = (itemId: string) => `cpc${itemId.replace(/-/g, '').toLowerCase()}`

const doisDigitos = (n: number) => String(n).padStart(2, '0')

/** Soma minutos a uma data e hora locais ("2026-12-10", "23:30") sem passar por fusos. */
export function somarMinutos(data: string, hora: string, minutos: number) {
  const [a, m, d] = data.split('-').map(Number) as [number, number, number]
  const [h, mi] = hora.split(':').map(Number) as [number, number]
  const t = new Date(Date.UTC(a, m - 1, d, h, mi) + minutos * 60_000)
  return {
    data: `${t.getUTCFullYear()}-${doisDigitos(t.getUTCMonth() + 1)}-${doisDigitos(t.getUTCDate())}`,
    hora: `${doisDigitos(t.getUTCHours())}:${doisDigitos(t.getUTCMinutes())}`,
  }
}

/** Última linha da descrição dos eventos criados pela app (não volta para as notas). */
export const ASSINATURA = 'Criado no Cá por Casa'

export const DURACAO_POR_DEFEITO = { agendamento: 60, outro: 30 }

export interface EventoGoogle {
  id?: string
  status?: string
  summary?: string
  description?: string
  location?: string
  recurrence?: string[]
  recurringEventId?: string
  start?: { date?: string; dateTime?: string; timeZone?: string }
  end?: { date?: string; dateTime?: string; timeZone?: string }
  extendedProperties?: { private?: Record<string, string> }
  transparency?: 'opaque' | 'transparent'
}

const grupos = (s: string, n: number) => s.replace(new RegExp(`(\\d{${n}})(?=\\d)`, 'g'), '$1 ')

/** Item → corpo do evento (Calendar API v3). Hora de Lisboa; sem hora, evento de dia inteiro. */
export function eventoDe(item: ItemCal): EventoGoogle {
  const data = dataDoEvento(item)!
  const linhas: string[] = []
  if (item.tipo === 'conta') {
    linhas.push(item.debito_direto ? 'Conta · débito direto' : 'Conta')
    if (item.mb_entidade) linhas.push(`Entidade ${item.mb_entidade}`)
    if (item.mb_referencia) linhas.push(`Referência ${grupos(item.mb_referencia, 3)}`)
  }
  if (item.notas) linhas.push(item.notas)
  linhas.push(ASSINATURA)

  let start: EventoGoogle['start']
  let end: EventoGoogle['end']
  if (item.hora) {
    const hora = item.hora.slice(0, 5)
    const dur =
      item.duracao_min ??
      (item.tipo === 'agendamento' ? DURACAO_POR_DEFEITO.agendamento : DURACAO_POR_DEFEITO.outro)
    const fim = somarMinutos(data, hora, dur)
    start = { dateTime: `${data}T${hora}:00`, timeZone: FUSO }
    end = { dateTime: `${fim.data}T${fim.hora}:00`, timeZone: FUSO }
  } else {
    start = { date: data }
    end = { date: somarMinutos(data, '00:00', 24 * 60).data }
  }
  return {
    summary: item.titulo,
    description: linhas.join('\n'),
    location: item.local ?? undefined,
    start,
    end,
    status: 'confirmed',
    extendedProperties: { private: { cpcItemId: item.id } },
  }
}

const formatador = new Intl.DateTimeFormat('en-GB', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Instante → data e hora de Lisboa. */
export function emLisboa(instante: Date) {
  const p = Object.fromEntries(formatador.formatToParts(instante).map((x) => [x.type, x.value]))
  return { data: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` }
}

export interface CamposAgendamento {
  titulo: string
  notas: string | null
  local: string | null
  proxima_data: string
  hora: string | null
  duracao_min: number | null
}

/** Evento do «Casa» → campos de um agendamento. null se não serve (cancelado, série, sem data). */
export function agendamentoDe(ev: EventoGoogle): CamposAgendamento | null {
  if (ev.status === 'cancelled' || ev.recurrence?.length) return null
  const titulo = (ev.summary ?? '').trim().slice(0, 200) || 'Sem título'
  const notas = (ev.description ?? '').replace(new RegExp(`\\n?${ASSINATURA}\\s*$`), '').trim()
  const base = { titulo, notas: notas || null, local: ev.location?.trim() || null }
  if (ev.start?.dateTime) {
    const ini = new Date(ev.start.dateTime)
    const l = emLisboa(ini)
    const fim = ev.end?.dateTime ? new Date(ev.end.dateTime) : null
    const dur = fim ? Math.round((fim.getTime() - ini.getTime()) / 60_000) : null
    return { ...base, proxima_data: l.data, hora: l.hora, duracao_min: dur && dur > 0 ? dur : null }
  }
  if (ev.start?.date) return { ...base, proxima_data: ev.start.date, hora: null, duracao_min: null }
  return null
}

export type Alteracao =
  | ({ acao: 'criar'; google_event_id: string; calendar_id: string } & CamposAgendamento)
  | ({ acao: 'atualizar'; item_id: string } & CamposAgendamento)
  | { acao: 'apagar'; item_id: string }

const mesmos = (a: CamposAgendamento, b: Partial<ItemCal>) =>
  a.titulo === b.titulo &&
  a.notas === (b.notas ?? null) &&
  a.local === (b.local ?? null) &&
  a.proxima_data === b.proxima_data &&
  a.hora === (b.hora ? b.hora.slice(0, 5) : null) &&
  a.duracao_min === (b.duracao_min ?? null)

/**
 * Eventos alterados no «Casa» (desde o último syncToken) → alterações na app.
 * - Eventos criados pela app (cpcItemId) só mexem em agendamentos; tarefas e contas mandam na app.
 * - Eventos novos criados fora da app entram como agendamentos de "Ambos".
 * - Eventos antigos (antes de ontem) e séries recorrentes não entram.
 */
export function planoSync(
  eventos: EventoGoogle[],
  itensPorEvento: Map<string, Pick<ItemCal, 'id' | 'tipo'> & Partial<ItemCal>>,
  casaCalendarId: string,
  hoje: string,
): Alteracao[] {
  const ontem = somarMinutos(hoje, '00:00', -24 * 60).data
  const out: Alteracao[] = []
  for (const ev of eventos) {
    if (!ev.id) continue
    const item = itensPorEvento.get(ev.id)
    if (item) {
      if (item.tipo !== 'agendamento') continue
      const campos = agendamentoDe(ev)
      if (!campos) {
        if (ev.status === 'cancelled') out.push({ acao: 'apagar', item_id: item.id })
        continue
      }
      if (!mesmos(campos, item)) out.push({ acao: 'atualizar', item_id: item.id, ...campos })
      continue
    }
    if (daApp(ev)) continue // da app (item, viagem ou data especial): a app é que manda
    if (ev.recurringEventId) continue // ocorrência de uma série
    const campos = agendamentoDe(ev)
    if (!campos || campos.proxima_data < ontem) continue
    out.push({ acao: 'criar', google_event_id: ev.id, calendar_id: casaCalendarId, ...campos })
  }
  return out
}

/** Evento criado pela app (tarefa, conta, agendamento, viagem ou data especial). */
export const daApp = (ev: EventoGoogle) =>
  Object.keys(ev.extendedProperties?.private ?? {}).some((k) => k.startsWith('cpc'))

// ---------------------------------------------------------------------------
// Dia 6: viagens (interruptor "Férias") e datas especiais de Nós, sempre no «Casa».
// ---------------------------------------------------------------------------

export interface ViagemCal {
  id: string
  destino: string
  inicio: string
  fim: string
  notas: string | null
  google_event_id: string | null
  calendar_id: string | null
}

export interface DataEspecialCal {
  id: string
  tipo: 'decisao' | 'conversa' | 'data_especial'
  texto: string
  data: string | null
  google_event_id: string | null
  calendar_id: string | null
}

export const viagemVai = (_v: ViagemCal, int: Interruptores) => int.casa && int.ferias

/** As datas especiais vão sempre para o «Casa» (secção 7.9), se o «Casa» estiver ligado. */
export const dataEspecialVai = (n: DataEspecialCal, int: Interruptores) =>
  int.casa && n.tipo === 'data_especial' && !!n.data

const umDiaDepois = (data: string) => somarMinutos(data, '00:00', 24 * 60).data

/** Viagem → evento de dia inteiro, do primeiro ao último dia. */
export function eventoDeViagem(v: ViagemCal): EventoGoogle {
  return {
    summary: `Férias · ${v.destino}`,
    description: [v.notas, ASSINATURA].filter(Boolean).join('\n'),
    start: { date: v.inicio },
    end: { date: umDiaDepois(v.fim) },
    status: 'confirmed',
    transparency: 'transparent',
    extendedProperties: { private: { cpcViagemId: v.id } },
  }
}

/** Data especial → evento de dia inteiro que se repete todos os anos. */
export function eventoDeDataEspecial(n: DataEspecialCal): EventoGoogle {
  return {
    summary: n.texto,
    description: ASSINATURA,
    start: { date: n.data! },
    end: { date: umDiaDepois(n.data!) },
    recurrence: ['RRULE:FREQ=YEARLY'],
    status: 'confirmed',
    transparency: 'transparent',
    extendedProperties: { private: { cpcNosId: n.id } },
  }
}
