// Textos e regras das 4 notificações (secção 9). Puro e sem React: usado pela Edge Function
// "notificacoes" (através de supabase/functions/_shared/nucleo.gen.js) e testado com Vitest.
import {
  dataLocal,
  diaDaSemana,
  diaMes,
  diasEntre,
  estado,
  hojeEmLisboa,
  horaEmLisboa,
  somarDias,
  visivelPara,
  type ChavePessoa,
  type DataLocal,
  type ItemMotor,
  type Nomes,
  type PausaMotor,
} from '../recorrencia'

export type TipoNotificacao = 'resumo_dia' | 'contas_no_dia' | 'resumo_semana' | 'outro_tratou'

export interface PreferenciasNotificacoes {
  resumo_dia: boolean
  contas_no_dia: boolean
  resumo_semana: boolean
  outro_tratou: boolean
}

/** Por defeito (secção 9): todas ligadas menos "quando o outro trata de algo meu". */
export const NOTIFICACOES_POR_DEFEITO: PreferenciasNotificacoes = {
  resumo_dia: true,
  contas_no_dia: true,
  resumo_semana: true,
  outro_tratou: false,
}

export interface Mensagem {
  titulo: string
  corpo: string
  url: string
  etiqueta: string
}

export interface ItemNotificacao extends ItemMotor {
  id: string
  titulo: string
  hora: string | null
  aparece_hoje: boolean
  arquivado: boolean
}

export interface Garantia {
  titulo: string
  fim_garantia: string
}

/** Horas de Lisboa a que as notificações saem (o cron corre de hora a hora). */
export const HORA_RESUMO_DIA = 8
export const HORA_RESUMO_SEMANA = 21
/** Aviso de garantia: 30 dias antes de acabar (secção 7.8). */
export const DIAS_AVISO_GARANTIA = 30

/** O que esta passagem do cron faz, pela hora de Lisboa (a mudança da hora não mexe). */
export function momentos(agora: Date) {
  const hoje = hojeEmLisboa(agora)
  const hora = Number(horaEmLisboa(agora).slice(0, 2))
  return {
    hoje,
    resumoDia: hora === HORA_RESUMO_DIA,
    resumoSemana: hora === HORA_RESUMO_SEMANA && diaDaSemana(hoje) === 7,
  }
}

/** "A", "A e B", "A, B e C", "A, B, C e mais 2" */
export function listaCurta(titulos: string[], max = 3): string {
  if (titulos.length <= max) {
    if (titulos.length <= 1) return titulos.join('')
    return `${titulos.slice(0, -1).join(', ')} e ${titulos.at(-1)}`
  }
  return `${titulos.slice(0, max).join(', ')} e mais ${titulos.length - max}`
}

const hora = (h: string) => {
  const [hh, mm] = h.split(':') as [string, string]
  return mm === '00' ? `${Number(hh)}h` : `${Number(hh)}h${mm}`
}

const daPessoa = (i: ItemNotificacao, chave: ChavePessoa) => !i.arquivado && visivelPara(i, chave)

/** Para hoje (atrasadas e de hoje) dessa pessoa + de qualquer um, como na página Hoje. */
export function paraHojeDe(
  itens: ItemNotificacao[],
  pausas: PausaMotor[],
  hoje: DataLocal,
  chave: ChavePessoa,
) {
  return itens
    .filter((i) => daPessoa(i, chave) && i.tipo !== 'agendamento' && i.aparece_hoje)
    .map((i) => ({ i, e: estado(i, hoje, pausas) }))
    .filter(({ e }) => e.estado === 'hoje' || e.estado === 'atrasada')
    .sort(
      (a, b) =>
        ('data' in a.e && 'data' in b.e ? a.e.data.localeCompare(b.e.data) : 0) ||
        a.i.titulo.localeCompare(b.i.titulo, 'pt'),
    )
    .map(({ i }) => i)
}

const agendamentosDe = (
  itens: ItemNotificacao[],
  chave: ChavePessoa,
  de: DataLocal,
  ate: DataLocal,
) =>
  itens
    .filter(
      (i) =>
        daPessoa(i, chave) &&
        i.tipo === 'agendamento' &&
        i.proxima_data !== null &&
        i.proxima_data >= de &&
        i.proxima_data <= ate,
    )
    .sort((a, b) =>
      `${a.proxima_data}${a.hora ?? ''}`.localeCompare(`${b.proxima_data}${b.hora ?? ''}`),
    )

/** Garantias que chegam hoje aos 30 dias do fim (avisa uma vez). */
export function garantiasAAcabar(garantias: Garantia[], hoje: DataLocal) {
  return garantias.filter((g) => diasEntre(hoje, dataLocal(g.fim_garantia)) === DIAS_AVISO_GARANTIA)
}

/** Resumo do dia às 8h. null se não houver nada a dizer. */
export function resumoDia(
  itens: ItemNotificacao[],
  pausas: PausaMotor[],
  hoje: DataLocal,
  chave: ChavePessoa,
  nomes: Nomes,
  garantias: Garantia[] = [],
): Mensagem | null {
  const tarefas = paraHojeDe(itens, pausas, hoje, chave).map((i) => i.titulo)
  const agenda = agendamentosDe(itens, chave, hoje, hoje).map((i) =>
    i.hora ? `${i.titulo} às ${hora(i.hora)}` : i.titulo,
  )
  const avisos = garantiasAAcabar(garantias, hoje).map(
    (g) => `A garantia de ${g.titulo} acaba a ${diaMes(dataLocal(g.fim_garantia))}.`,
  )
  if (!tarefas.length && !agenda.length && !avisos.length) return null
  const linhas = [
    tarefas.length ? `Para hoje: ${listaCurta(tarefas)}.` : 'Nada para hoje.',
    ...(agenda.length ? [`Agendado: ${listaCurta(agenda)}.`] : []),
    ...avisos,
  ]
  return {
    titulo: `Bom dia, ${nomes[chave]}`,
    corpo: linhas.join('\n'),
    url: '/',
    etiqueta: `resumo-dia-${hoje}`,
  }
}

/** Contas no dia em que vencem (as de débito direto já foram tratadas às 6h). */
export function contasNoDia(
  itens: ItemNotificacao[],
  pausas: PausaMotor[],
  hoje: DataLocal,
  chave: ChavePessoa,
): Mensagem | null {
  const contas = itens
    .filter((i) => daPessoa(i, chave) && i.tipo === 'conta')
    .filter((i) => {
      const e = estado(i, hoje, pausas)
      return e.estado === 'hoje'
    })
    .map((i) => i.titulo)
  if (!contas.length) return null
  return {
    titulo: contas.length === 1 ? 'Conta para hoje' : 'Contas para hoje',
    corpo: `${listaCurta(contas)}.`,
    url: '/tarefas?tipo=contas',
    etiqueta: `contas-${hoje}`,
  }
}

const DIAS_CURTOS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']

/** Resumo da semana, domingo às 21h: o que vem de segunda a domingo. */
export function resumoSemana(
  itens: ItemNotificacao[],
  pausas: PausaMotor[],
  domingo: DataLocal,
  chave: ChavePessoa,
): Mensagem | null {
  const segunda = somarDias(domingo, 1)
  const fim = somarDias(domingo, 7)
  const dia = (d: DataLocal) => DIAS_CURTOS[diaDaSemana(d) - 1]!
  const agenda = agendamentosDe(itens, chave, segunda, fim).map(
    (i) => `${i.titulo} (${dia(dataLocal(i.proxima_data!))}${i.hora ? ` ${hora(i.hora)}` : ''})`,
  )
  const tarefas = itens
    .filter((i) => daPessoa(i, chave) && i.tipo !== 'agendamento' && i.aparece_hoje)
    .map((i) => ({ i, e: estado(i, segunda, pausas) }))
    .filter(({ e }) => 'data' in e && e.estado !== 'em_pausa' && e.data >= segunda && e.data <= fim)
    .sort(
      (a, b) =>
        ('data' in a.e && 'data' in b.e ? a.e.data.localeCompare(b.e.data) : 0) ||
        a.i.titulo.localeCompare(b.i.titulo, 'pt'),
    )
    .map(({ i, e }) => `${i.titulo} (${dia((e as { data: DataLocal }).data)})`)
  if (!agenda.length && !tarefas.length) return null
  return {
    titulo: 'A semana que vem',
    corpo: [
      ...(agenda.length ? [`Agendado: ${listaCurta(agenda, 4)}.`] : []),
      ...(tarefas.length ? [`Tarefas e contas: ${listaCurta(tarefas, 4)}.`] : []),
    ].join('\n'),
    url: '/agenda',
    etiqueta: `semana-${segunda}`,
  }
}

/**
 * "Quando o outro trata de algo que era meu": a quem avisar (ou null).
 * Era meu = quem trata sou eu, ou alterna e era a minha vez.
 */
export function destinatarioOutroTratou(
  item: Pick<ItemNotificacao, 'quem'>,
  conclusao: { feita_por: ChavePessoa | null; anterior_proximo_quem: ChavePessoa | null },
): ChavePessoa | null {
  if (!conclusao.feita_por) return null
  const dono =
    item.quem === 'nuno' || item.quem === 'rita'
      ? item.quem
      : item.quem === 'alternar'
        ? conclusao.anterior_proximo_quem
        : null
  return dono && dono !== conclusao.feita_por ? dono : null
}

export function mensagemOutroTratou(
  item: Pick<ItemNotificacao, 'id' | 'titulo'>,
  quemTratou: ChavePessoa,
  feitaEm: Date,
  nomes: Nomes,
): Mensagem {
  const pelo = quemTratou === 'rita' ? 'pela' : 'pelo'
  return {
    titulo: item.titulo,
    corpo: `Tratado ${pelo} ${nomes[quemTratou]} às ${hora(horaEmLisboa(feitaEm))}.`,
    url: '/tarefas',
    etiqueta: `tratado-${item.id}`,
  }
}
