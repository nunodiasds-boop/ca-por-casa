// Calendários Google (secção 8).
//   { acao: 'fila' } → escreve no Google o que está em calendario_fila (gatilhos em item, viagem
//                      e nos_registo: viagens e datas especiais vão sempre para o «Casa»)
//   { acao: 'sync' } → lê o «Casa» com syncToken e depois trata a fila (pg_cron, a cada 15 min)
// Só aceita a chave interna (Authorization: Bearer <CHAVE_INTERNA>), usada pelo pg_net.

import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'
import {
  INTERRUPTORES_POR_DEFEITO,
  dataEspecialVai,
  destinoDe,
  emLisboa,
  eventoDe,
  eventoDeDataEspecial,
  eventoDeViagem,
  idDoEvento,
  planoSync,
  vaiParaCalendario,
  viagemVai,
  type DataEspecialCal,
  type EventoGoogle,
  type Interruptores,
  type ItemCal,
  type ViagemCal,
} from '../_shared/calendario.ts'
import { decifrar, iguais } from '../_shared/cripto.ts'
import { ErroGoogle, api, cal, evento, renovar } from '../_shared/google.ts'
import { admin, json } from '../_shared/supabase.ts'

interface Conta {
  id: string
  pessoa_id: string
  agregado_id: string
  refresh_token_cifrado: string | null
  calendar_id_pessoal: string | null
  casa_calendar_id: string | null
  sync_token: string | null
}

interface Alvo {
  calId: string
  conta: Conta
}

interface Agregado {
  id: string
  int: Interruptores
  pessoal: Partial<Record<'nuno' | 'rita', Alvo>>
  casa: Alvo | null
}

type Tabela = 'item' | 'viagem' | 'nos_registo'

interface Pedido {
  id: number
  agregado_id: string
  /** id do registo (item, viagem ou nos_registo, conforme `tabela`). */
  item_id: string
  tabela: Tabela
  op: 'atualizar' | 'apagar'
  google_event_id: string | null
  calendar_id: string | null
  tentativas: number
}

const MAX_TENTATIVAS = 5

/** Contas Google e interruptores de cada agregado, com os access tokens em cache. */
class Contexto {
  private tokens = new Map<string, Promise<string>>()
  private agregados = new Map<string, Promise<Agregado>>()
  constructor(private sb: SupabaseClient) {}

  token(conta: Conta): Promise<string> {
    let t = this.tokens.get(conta.id)
    if (!t) {
      t = (async () => {
        if (!conta.refresh_token_cifrado) throw new Error('conta sem token')
        try {
          return (await renovar(await decifrar(conta.refresh_token_cifrado))).access_token
        } catch (e) {
          if (e instanceof ErroGoogle && e.corpo.includes('invalid_grant')) {
            await this.sb
              .from('google_conta')
              .update({ erro: 'A autorização expirou. Volta a ligar a conta Google.' })
              .eq('id', conta.id)
          }
          throw e
        }
      })()
      this.tokens.set(conta.id, t)
    }
    return t
  }

  agregado(id: string): Promise<Agregado> {
    let a = this.agregados.get(id)
    if (!a) {
      a = (async () => {
        const [{ data: ag }, { data: pessoas }, { data: contas }] = await Promise.all([
          this.sb.from('agregado').select('calendario_json').eq('id', id).single(),
          this.sb.from('pessoa').select('id, chave').eq('agregado_id', id),
          this.sb
            .from('google_conta')
            .select(
              'id, pessoa_id, agregado_id, refresh_token_cifrado, calendar_id_pessoal, casa_calendar_id, sync_token',
            )
            .eq('agregado_id', id)
            .not('refresh_token_cifrado', 'is', null),
        ])
        const int = {
          ...INTERRUPTORES_POR_DEFEITO,
          ...((ag?.calendario_json as Partial<Interruptores>) ?? {}),
        }
        const chave = new Map((pessoas ?? []).map((p) => [p.id as string, p.chave as string]))
        const pessoal: Agregado['pessoal'] = {}
        let casa: Alvo | null = null
        // O «Casa» é escrito e lido com a conta do Nuno (dono); a da Rita fica de reserva.
        const ordenadas = ((contas ?? []) as Conta[]).sort((a, b) =>
          (chave.get(a.pessoa_id) ?? '').localeCompare(chave.get(b.pessoa_id) ?? ''),
        )
        for (const c of ordenadas) {
          const k = chave.get(c.pessoa_id)
          if ((k === 'nuno' || k === 'rita') && c.calendar_id_pessoal) {
            pessoal[k] = { calId: c.calendar_id_pessoal, conta: c }
          }
          if (!casa && c.casa_calendar_id) casa = { calId: c.casa_calendar_id, conta: c }
        }
        return { id, int, pessoal, casa }
      })()
      this.agregados.set(id, a)
    }
    return a
  }

  /** A conta que consegue mexer num calendário (para apagar onde o evento estava). */
  async contaDe(agregadoId: string, calId: string): Promise<Conta | null> {
    const ag = await this.agregado(agregadoId)
    if (ag.casa?.calId === calId) return ag.casa.conta
    for (const a of Object.values(ag.pessoal)) if (a?.calId === calId) return a.conta
    return null
  }
}

const naoExiste = (e: unknown) => e instanceof ErroGoogle && (e.estado === 404 || e.estado === 410)

async function apagarEvento(ctx: Contexto, agregadoId: string, calId: string, evId: string) {
  const conta = await ctx.contaDe(agregadoId, calId)
  if (!conta) return // conta desligada: o evento fica onde está
  try {
    await api(await ctx.token(conta), evento(calId, evId), { method: 'DELETE' })
  } catch (e) {
    if (!naoExiste(e)) throw e
  }
}

interface Ids {
  google_event_id: string | null
  calendar_id: string | null
}

/**
 * Põe o calendário de acordo com um registo: apaga o evento se já não deve estar lá (ou mudou de
 * calendário) e cria ou atualiza no alvo. Devolve os novos ids (ou null se não mudaram).
 */
async function acertarEvento(
  ctx: Contexto,
  agregadoId: string,
  registo: { id: string } & Ids,
  alvo: Alvo | null,
  deve: boolean,
  corpo: () => EventoGoogle,
): Promise<Ids | null> {
  let ids: Ids = { google_event_id: registo.google_event_id, calendar_id: registo.calendar_id }

  if (ids.google_event_id && ids.calendar_id && (!deve || ids.calendar_id !== alvo?.calId)) {
    await apagarEvento(ctx, agregadoId, ids.calendar_id, ids.google_event_id)
    ids = { google_event_id: null, calendar_id: null }
  }

  if (deve && alvo) {
    const token = await ctx.token(alvo.conta)
    const evCorpo = corpo()
    const patch = (evId: string) =>
      api<EventoGoogle>(token, evento(alvo.calId, evId), { method: 'PATCH', body: evCorpo })
    const inserir = async () => {
      const evId = idDoEvento(registo.id)
      try {
        await api(token, `${cal(alvo.calId)}/events`, {
          method: 'POST',
          body: { id: evId, ...evCorpo },
        })
      } catch (e) {
        // Já existe (ou foi apagado antes): o PATCH com status confirmed repõe-no.
        if (e instanceof ErroGoogle && e.estado === 409) await patch(evId)
        else throw e
      }
      return evId
    }
    if (ids.google_event_id) {
      try {
        await patch(ids.google_event_id)
      } catch (e) {
        if (!naoExiste(e)) throw e
        ids = { google_event_id: await inserir(), calendar_id: alvo.calId }
      }
    } else {
      ids = { google_event_id: await inserir(), calendar_id: alvo.calId }
    }
  }

  return ids.google_event_id === registo.google_event_id && ids.calendar_id === registo.calendar_id
    ? null
    : ids
}

/** Tarefas, contas e agendamentos: regra de destino (Nuno / Rita / «Casa»). */
async function acertar(ctx: Contexto, item: ItemCal & { agregado_id: string }) {
  const ag = await ctx.agregado(item.agregado_id)
  const destino = destinoDe(item.quem)
  const alvo = destino === 'casa' ? ag.casa : (ag.pessoal[destino] ?? null)
  const deve = !!alvo && vaiParaCalendario(item, ag.int)
  return acertarEvento(ctx, ag.id, item, alvo, deve, () => eventoDe(item))
}

/** Viagens e datas especiais: sempre no «Casa». */
async function acertarRegisto(
  ctx: Contexto,
  tabela: 'viagem' | 'nos_registo',
  r: (ViagemCal | DataEspecialCal) & { agregado_id: string },
) {
  const ag = await ctx.agregado(r.agregado_id)
  if (tabela === 'viagem') {
    const v = r as ViagemCal
    return acertarEvento(ctx, ag.id, v, ag.casa, !!ag.casa && viagemVai(v, ag.int), () =>
      eventoDeViagem(v),
    )
  }
  const n = r as DataEspecialCal
  return acertarEvento(ctx, ag.id, n, ag.casa, !!ag.casa && dataEspecialVai(n, ag.int), () =>
    eventoDeDataEspecial(n),
  )
}

const CAMPOS: Record<Tabela, string> = {
  item: '*',
  viagem: 'id, agregado_id, destino, inicio, fim, notas, google_event_id, calendar_id',
  nos_registo: 'id, agregado_id, tipo, texto, data, google_event_id, calendar_id',
}

async function processarFila(sb: SupabaseClient, ctx: Contexto) {
  let feitos = 0
  const falhas: string[] = []
  for (let volta = 0; volta < 10; volta++) {
    const { data, error } = await sb.rpc('calendario_reclamar', { p_limite: 100 })
    if (error) throw error
    const pedidos = (data ?? []) as Pedido[]
    if (pedidos.length === 0) break

    // Um registo mudado várias vezes conta uma vez; os 'apagar' guardam onde estava o evento.
    const ultimos = new Map<string, Pedido>()
    for (const p of pedidos) {
      p.tabela ??= 'item'
      ultimos.set(`${p.tabela}:${p.op}:${p.item_id}:${p.google_event_id ?? ''}`, p)
    }
    const porId = new Map<string, Record<string, unknown>>()
    for (const tabela of ['item', 'viagem', 'nos_registo'] as const) {
      const ids = [
        ...new Set(
          pedidos.filter((p) => p.op === 'atualizar' && p.tabela === tabela).map((p) => p.item_id),
        ),
      ]
      if (!ids.length) continue
      const { data } = await sb.from(tabela).select(CAMPOS[tabela]).in('id', ids)
      for (const r of (data ?? []) as unknown as Record<string, unknown>[]) {
        porId.set(`${tabela}:${r.id as string}`, r)
      }
    }

    for (const p of ultimos.values()) {
      try {
        if (p.op === 'apagar') {
          if (p.google_event_id && p.calendar_id) {
            await apagarEvento(ctx, p.agregado_id, p.calendar_id, p.google_event_id)
          }
        } else {
          const r = porId.get(`${p.tabela}:${p.item_id}`)
          if (!r) continue
          const novos =
            p.tabela === 'item'
              ? await acertar(ctx, r as unknown as ItemCal & { agregado_id: string })
              : await acertarRegisto(
                  ctx,
                  p.tabela,
                  r as unknown as ViagemCal & { agregado_id: string },
                )
          if (novos) {
            const { error: e } = await sb.from(p.tabela).update(novos).eq('id', p.item_id)
            if (e) throw e
          }
        }
        feitos++
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        falhas.push(msg)
        if (p.tentativas + 1 < MAX_TENTATIVAS) {
          await sb.from('calendario_fila').insert({
            agregado_id: p.agregado_id,
            item_id: p.item_id,
            tabela: p.tabela,
            op: p.op,
            google_event_id: p.google_event_id,
            calendar_id: p.calendar_id,
            tentativas: p.tentativas + 1,
            erro: msg.slice(0, 500),
          })
        }
      }
    }
    if (falhas.length) break // o resto tenta-se no próximo cron
  }
  return { feitos, falhas }
}

/** Lê o «Casa» desde o último syncToken; eventos novos entram como agendamentos de "Ambos". */
async function sincronizarCasa(sb: SupabaseClient, ctx: Contexto, agregadoId: string) {
  const ag = await ctx.agregado(agregadoId)
  if (!ag.casa) return 0
  const { calId, conta } = ag.casa
  const token = await ctx.token(conta)

  const ler = async (syncToken: string | null) => {
    const eventos: EventoGoogle[] = []
    let pageToken: string | undefined
    for (;;) {
      const query: Record<string, string> = { maxResults: '250' }
      if (syncToken) query.syncToken = syncToken
      if (pageToken) query.pageToken = pageToken
      const r = await api<{
        items?: EventoGoogle[]
        nextPageToken?: string
        nextSyncToken?: string
      }>(token, `${cal(calId)}/events`, { query })
      eventos.push(...(r.items ?? []))
      if (r.nextPageToken) pageToken = r.nextPageToken
      else return { eventos, proximo: r.nextSyncToken ?? null }
    }
  }

  let r
  try {
    r = await ler(conta.sync_token)
  } catch (e) {
    // 410: o syncToken caducou → leitura completa.
    if (e instanceof ErroGoogle && e.estado === 410) r = await ler(null)
    else throw e
  }

  const { data: itens } = await sb
    .from('item')
    .select('id, tipo, titulo, notas, local, proxima_data, hora, duracao_min, google_event_id')
    .eq('agregado_id', agregadoId)
    .eq('calendar_id', calId)
    .not('google_event_id', 'is', null)
  const porEvento = new Map(
    (itens ?? []).map((i) => [i.google_event_id as string, i as unknown as ItemCal]),
  )
  const plano = planoSync(r.eventos, porEvento, calId, emLisboa(new Date()).data)
  if (plano.length) {
    const { error } = await sb.rpc('calendario_aplicar', {
      p_agregado_id: agregadoId,
      p_alteracoes: plano,
    })
    if (error) throw error
  }
  await sb
    .from('google_conta')
    .update({ sync_token: r.proximo, ultima_sync: new Date().toISOString(), erro: null })
    .eq('id', conta.id)
  return plano.length
}

Deno.serve(async (req) => {
  const chave = Deno.env.get('CHAVE_INTERNA') ?? ''
  const recebida = req.headers.get('Authorization')?.replace(/^Bearer /, '') ?? ''
  if (!chave || !iguais(recebida, chave)) return json({ erro: 'nao_autorizado' }, 401)

  const { acao } = (await req.json().catch(() => ({}))) as { acao?: string }
  const sb = admin()
  const ctx = new Contexto(sb)
  const resultado: Record<string, unknown> = {}

  try {
    if (acao === 'sync') {
      const { data: contas } = await sb
        .from('google_conta')
        .select('agregado_id')
        .not('casa_calendar_id', 'is', null)
      const agregados = [...new Set((contas ?? []).map((c) => c.agregado_id as string))]
      const sync: Record<string, number | string> = {}
      for (const id of agregados) {
        try {
          sync[id] = await sincronizarCasa(sb, ctx, id)
        } catch (e) {
          console.error('sync', id, e)
          sync[id] = e instanceof Error ? e.message : String(e)
        }
      }
      resultado.sync = sync
    }
    resultado.fila = await processarFila(sb, ctx)
    return json({ ok: true, ...resultado })
  } catch (e) {
    console.error('calendario-sync', e)
    return json({ ok: false, erro: e instanceof Error ? e.message : String(e) }, 500)
  }
})
