// Notificações (secção 9) e débito direto (secção 5.2), no servidor.
//   { acao: 'hora' }                    (pg_cron, minuto 1 de cada hora; chave interna)
//       → trata os débitos diretos vencidos (a partir das 06:00 de Lisboa)
//       → 08:00: resumo do dia e contas no dia; domingo 21:00: resumo da semana
//   { acao: 'tratado', conclusao_id }   (gatilho em conclusao; chave interna)
//       → avisa o outro, se era dele e se ele quer saber
//   { acao: 'teste' }                   (sessão da app) → notificação de teste para quem pediu
// verify_jwt = false: o acesso é verificado aqui (chave interna ou sessão).

import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'
import {
  HORA_DEBITO_DIRETO,
  NOTIFICACOES_POR_DEFEITO,
  contasNoDia,
  dataLocal,
  debitoDiretoPendente,
  destinatarioOutroTratou,
  instanteEmLisboa,
  mensagemOutroTratou,
  momentos,
  resumoDia,
  resumoSemana,
  tratar,
} from '../_shared/nucleo.gen.js'
import { CORS, admin, json } from '../_shared/supabase.ts'
import { chamadaInterna, pessoaDaSessao } from '../_shared/sessao.ts'
import { enviar, type ChavesVapid, type Notificacao } from '../_shared/webpush.ts'

type Chave = 'nuno' | 'rita'
type Tipo = 'resumo_dia' | 'contas_no_dia' | 'resumo_semana' | 'outro_tratou'

interface Pessoa {
  id: string
  agregado_id: string
  chave: Chave
  nome: string
}

const vapid = (): ChavesVapid | null => {
  const publica = Deno.env.get('VAPID_PUBLIC_KEY')
  const privada = Deno.env.get('VAPID_PRIVATE_KEY')
  if (!publica || !privada) return null
  return {
    publica,
    privada,
    assunto: Deno.env.get('VAPID_SUBJECT') ?? 'mailto:nao-responder@exemplo.invalid',
  }
}

/** Envia para todos os telemóveis da pessoa; apaga as subscrições que já não existem. */
async function enviarA(sb: SupabaseClient, pessoaId: string, n: Notificacao) {
  const v = vapid()
  if (!v) throw new Error('Faltam VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY nos segredos')
  const { data: subs } = await sb
    .from('push_subscricao')
    .select('id, endpoint, chaves')
    .eq('pessoa_id', pessoaId)
  let enviadas = 0
  for (const s of subs ?? []) {
    try {
      const r = await enviar(
        { endpoint: s.endpoint as string, chaves: s.chaves as { p256dh: string; auth: string } },
        n,
        v,
      )
      if (r === 'expirada') await sb.from('push_subscricao').delete().eq('id', s.id)
      if (r === 'enviada') enviadas++
    } catch (e) {
      console.error('push', pessoaId, e)
    }
  }
  return enviadas
}

/** Marca como enviada antes de enviar (no máximo uma vez). false = já tinha sido. */
async function primeiraVez(sb: SupabaseClient, p: Pessoa, tipo: Tipo, chave: string) {
  const { data, error } = await sb
    .from('notificacao_enviada')
    .upsert(
      { agregado_id: p.agregado_id, pessoa_id: p.id, tipo, chave },
      { onConflict: 'pessoa_id,tipo,chave', ignoreDuplicates: true },
    )
    .select('id')
  if (error) throw error
  return (data ?? []).length > 0
}

async function preferencias(sb: SupabaseClient) {
  const { data } = await sb.from('preferencia').select('pessoa_id, notificacoes_json')
  return new Map(
    (data ?? []).map((p) => [
      p.pessoa_id as string,
      { ...NOTIFICACOES_POR_DEFEITO, ...((p.notificacoes_json as object) ?? {}) } as Record<
        Tipo,
        boolean
      >,
    ]),
  )
}

const CAMPOS_ITEM =
  'id, agregado_id, tipo, titulo, quem, proximo_quem, essencial, periodicidade, rrule, modo, janela_dias, data_inicio, proxima_data, adiado_para, debito_direto, hora, aparece_hoje, arquivado'

/** Débito direto: no dia de vencimento, a partir das 06:00, a conta passa a tratada. */
async function debitosDiretos(sb: SupabaseClient, agora: Date) {
  const { data: contas, error } = await sb
    .from('item')
    .select(CAMPOS_ITEM)
    .eq('tipo', 'conta')
    .eq('debito_direto', true)
    .eq('arquivado', false)
    .not('proxima_data', 'is', null)
    .lte('proxima_data', momentos(agora).hoje)
  if (error) throw error
  let tratadas = 0
  for (const original of contas ?? []) {
    let item = original
    const { data: conclusoes } = await sb
      .from('conclusao')
      .select(
        'feita_por, feita_em, origem, desfeita, anterior_proxima_data, anterior_adiado_para, anterior_proximo_quem',
      )
      .eq('item_id', item.id)
      .eq('origem', 'debito_direto')
    // Contas em atraso seguem o calendário: cada fatura vencida é tratada (no máximo 24).
    for (
      let volta = 0;
      volta < 24 && debitoDiretoPendente(item, agora, conclusoes ?? []);
      volta++
    ) {
      const quando = instanteEmLisboa(dataLocal(item.proxima_data), HORA_DEBITO_DIRETO)
      const r = tratar(item, { quem: null, agora: quando, origem: 'debito_direto' })
      const { error: e } = await sb.rpc('tratar_item_servidor', {
        p_item_id: item.id,
        p_esperado_proxima_data: item.proxima_data,
        p_esperado_adiado_para: item.adiado_para,
        p_nova_proxima_data: r.item.proxima_data,
        p_novo_proximo_quem: r.item.proximo_quem,
        p_origem: 'debito_direto',
        p_pessoa_id: null,
      })
      if (e) {
        console.error('debito', item.id, e.message)
        break
      }
      item = { ...item, ...r.item }
      tratadas++
    }
  }
  return tratadas
}

async function resumos(sb: SupabaseClient, agora: Date) {
  const m = momentos(agora)
  if (!m.resumoDia && !m.resumoSemana) return {}
  const [{ data: pessoas }, { data: itens }, { data: pausas }, { data: garantias }, prefs] =
    await Promise.all([
      sb.from('pessoa').select('id, agregado_id, chave, nome').not('user_id', 'is', null),
      sb.from('item').select(CAMPOS_ITEM).eq('arquivado', false),
      sb.from('pausa').select('agregado_id, inicio, fim, ativa').eq('ativa', true),
      sb
        .from('casa_registo')
        .select('agregado_id, titulo, fim_garantia')
        .eq('tipo', 'garantia')
        .not('fim_garantia', 'is', null),
      preferencias(sb),
    ])
  const enviadas: Record<string, number> = {}
  const doAgregado = <T extends { agregado_id: string }>(l: T[] | null, id: string) =>
    (l ?? []).filter((x) => x.agregado_id === id)

  for (const p of (pessoas ?? []) as Pessoa[]) {
    const pref = prefs.get(p.id) ?? NOTIFICACOES_POR_DEFEITO
    const nomes = Object.fromEntries(
      ((pessoas ?? []) as Pessoa[])
        .filter((x) => x.agregado_id === p.agregado_id)
        .map((x) => [x.chave, x.nome]),
    ) as Record<Chave, string>
    nomes.nuno ??= 'Nuno'
    nomes.rita ??= 'Rita'
    const is = doAgregado(itens, p.agregado_id)
    const ps = doAgregado(pausas, p.agregado_id)
    const candidatas: [Tipo, ReturnType<typeof resumoDia>][] = []
    if (m.resumoDia && pref.resumo_dia)
      candidatas.push([
        'resumo_dia',
        resumoDia(is, ps, m.hoje, p.chave, nomes, doAgregado(garantias, p.agregado_id)),
      ])
    if (m.resumoDia && pref.contas_no_dia)
      candidatas.push(['contas_no_dia', contasNoDia(is, ps, m.hoje, p.chave)])
    if (m.resumoSemana && pref.resumo_semana)
      candidatas.push(['resumo_semana', resumoSemana(is, ps, m.hoje, p.chave)])

    for (const [tipo, msg] of candidatas) {
      if (!msg || !(await primeiraVez(sb, p, tipo, m.hoje))) continue
      const n = await enviarA(sb, p.id, {
        titulo: msg.titulo,
        corpo: msg.corpo,
        url: msg.url,
        etiqueta: msg.etiqueta,
      })
      enviadas[`${p.chave}:${tipo}`] = n
    }
  }
  return enviadas
}

async function outroTratou(sb: SupabaseClient, conclusaoId: string) {
  const { data: c } = await sb
    .from('conclusao')
    .select('id, item_id, feita_por, feita_em, desfeita, anterior_proximo_quem')
    .eq('id', conclusaoId)
    .maybeSingle()
  if (!c || c.desfeita || !c.feita_por) return 'ignorada'
  const { data: item } = await sb
    .from('item')
    .select('id, agregado_id, titulo, quem')
    .eq('id', c.item_id)
    .maybeSingle()
  if (!item) return 'ignorada'
  const { data: pessoas } = await sb
    .from('pessoa')
    .select('id, agregado_id, chave, nome')
    .eq('agregado_id', item.agregado_id)
  const ps = (pessoas ?? []) as Pessoa[]
  const quemTratou = ps.find((p) => p.id === c.feita_por)
  if (!quemTratou) return 'ignorada'
  const alvo = destinatarioOutroTratou(item, {
    feita_por: quemTratou.chave,
    anterior_proximo_quem: c.anterior_proximo_quem,
  })
  const destino = ps.find((p) => p.chave === alvo)
  if (!destino) return 'ignorada'
  const pref = (await preferencias(sb)).get(destino.id) ?? NOTIFICACOES_POR_DEFEITO
  if (!pref.outro_tratou) return 'desligada'
  if (!(await primeiraVez(sb, destino, 'outro_tratou', c.id))) return 'repetida'
  const nomes = Object.fromEntries(ps.map((p) => [p.chave, p.nome])) as Record<Chave, string>
  const msg = mensagemOutroTratou(item, quemTratou.chave, new Date(c.feita_em), nomes)
  await enviarA(sb, destino.id, msg)
  return 'enviada'
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  const corpo = (await req.json().catch(() => ({}))) as {
    acao?: string
    conclusao_id?: string
    /** Só em chamadas internas: simular a hora (testes). */
    agora?: string
  }
  const sb = admin()

  try {
    if (corpo.acao === 'teste') {
      const eu = await pessoaDaSessao(req)
      if (!eu) return json({ erro: 'nao_autorizado' }, 401)
      const n = await enviarA(sb, eu.id, {
        titulo: 'Cá por Casa',
        corpo: `Notificações ligadas neste telemóvel, ${eu.nome}.`,
        url: '/definicoes',
        etiqueta: 'teste',
      })
      return json({ ok: n > 0, enviadas: n })
    }

    if (!chamadaInterna(req)) return json({ erro: 'nao_autorizado' }, 401)
    const agora = corpo.agora ? new Date(corpo.agora) : new Date()
    if (corpo.acao === 'hora') {
      const debitos = await debitosDiretos(sb, agora)
      const enviadas = await resumos(sb, agora)
      return json({ ok: true, debitos, enviadas })
    }
    if (corpo.acao === 'tratado' && corpo.conclusao_id) {
      return json({ ok: true, resultado: await outroTratou(sb, corpo.conclusao_id) })
    }
    return json({ erro: 'acao_invalida' }, 400)
  } catch (e) {
    console.error('notificacoes', e)
    return json({ ok: false, erro: e instanceof Error ? e.message : String(e) }, 500)
  }
})
