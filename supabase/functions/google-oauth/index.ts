// Ligar e desligar a conta Google de cada pessoa (secção 8).
//   POST { acao: 'iniciar' }  (sessão da app) → { url } para a página de autorização da Google
//   GET  ?code&state          (regresso da Google) → guarda o refresh token cifrado e volta à app
//   POST { acao: 'desligar' } (sessão da app) → revoga o token e apaga a ligação
// verify_jwt = false (o regresso da Google não traz sessão); a sessão é verificada aqui.

import { assinar, cifrar, decifrar, verificar } from '../_shared/cripto.ts'
import { api, cal, revogar, trocarCodigo, urlAutorizacao } from '../_shared/google.ts'
import { CORS, admin, json } from '../_shared/supabase.ts'

const VOLTAS = ['/agenda', '/definicoes']
const appUrl = () => (Deno.env.get('APP_URL') ?? 'http://127.0.0.1:5173').replace(/\/$/, '')

interface Estado {
  p: string // pessoa_id
  v: string // caminho de volta
  e: number // expira (ms)
}

async function pessoaDaSessao(req: Request) {
  const jwt = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!jwt) return null
  const sb = admin()
  const { data } = await sb.auth.getUser(jwt)
  if (!data.user) return null
  const { data: pessoa } = await sb
    .from('pessoa')
    .select('id, agregado_id, email')
    .eq('user_id', data.user.id)
    .maybeSingle()
  return pessoa
}

/** O «Casa»: o ID dos segredos (CASA_CALENDAR_ID) ou, sem ele, o calendário chamado "Casa". */
async function encontrarCasa(token: string): Promise<string | null> {
  const fixo = Deno.env.get('CASA_CALENDAR_ID')
  if (fixo) {
    try {
      const c = await api<{ id: string; accessRole: string }>(
        token,
        `/users/me/calendarList/${encodeURIComponent(fixo)}`,
      )
      return ['owner', 'writer'].includes(c.accessRole) ? c.id : null
    } catch {
      return null
    }
  }
  const l = await api<{ items: { id: string; summary?: string; summaryOverride?: string }[] }>(
    token,
    '/users/me/calendarList',
    { query: { minAccessRole: 'writer', maxResults: '250' } },
  )
  return l.items.find((c) => (c.summaryOverride ?? c.summary ?? '').trim() === 'Casa')?.id ?? null
}

async function regressar(url: URL) {
  const voltar = (caminho: string, resultado: string) =>
    Response.redirect(`${appUrl()}${caminho}?google=${resultado}`, 302)

  const estado = await verificar<Estado>(url.searchParams.get('state') ?? '')
  if (!estado || estado.e < Date.now()) return voltar('/agenda', 'expirou')
  const volta = VOLTAS.includes(estado.v) ? estado.v : '/agenda'
  const code = url.searchParams.get('code')
  if (!code) return voltar(volta, 'cancelado')

  try {
    const t = await trocarCodigo(code)
    if (!t.refresh_token) return voltar(volta, 'sem-acesso-offline')
    if (!t.scope?.includes('auth/calendar')) return voltar(volta, 'sem-permissao')

    const principal = await api<{ id: string }>(t.access_token, cal('primary'))
    const casa = await encontrarCasa(t.access_token)

    const sb = admin()
    const { data: pessoa } = await sb
      .from('pessoa')
      .select('id, agregado_id')
      .eq('id', estado.p)
      .single()
    if (!pessoa) return voltar(volta, 'erro')

    const { error } = await sb.from('google_conta').upsert(
      {
        pessoa_id: pessoa.id,
        agregado_id: pessoa.agregado_id,
        criado_por: pessoa.id,
        refresh_token_cifrado: await cifrar(t.refresh_token),
        email: principal.id,
        calendar_id_pessoal: principal.id,
        casa_calendar_id: casa,
        sync_token: null,
        erro: null,
      },
      { onConflict: 'pessoa_id' },
    )
    if (error) throw error

    await sb.rpc('_calendario_reavaliar', { p_agregado_id: pessoa.agregado_id })
    await sb.rpc('acordar_calendario', { p_acao: 'sync' })
    return voltar(volta, 'ligado')
  } catch (e) {
    console.error('google-oauth', e)
    return voltar(volta, 'erro')
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  const url = new URL(req.url)
  if (req.method === 'GET') return regressar(url)
  if (req.method !== 'POST') return json({ erro: 'metodo' }, 405)

  const pessoa = await pessoaDaSessao(req)
  if (!pessoa) return json({ erro: 'sem_sessao' }, 401)
  const corpo = (await req.json().catch(() => ({}))) as { acao?: string; volta?: string }

  if (corpo.acao === 'iniciar') {
    const estado: Estado = {
      p: pessoa.id,
      v: corpo.volta && VOLTAS.includes(corpo.volta) ? corpo.volta : '/agenda',
      e: Date.now() + 10 * 60_000,
    }
    const state = await assinar(estado)
    return json({ url: urlAutorizacao(state, pessoa.email) })
  }

  if (corpo.acao === 'desligar') {
    const sb = admin()
    const { data: conta } = await sb
      .from('google_conta')
      .select('refresh_token_cifrado')
      .eq('pessoa_id', pessoa.id)
      .maybeSingle()
    if (conta?.refresh_token_cifrado) {
      await revogar(await decifrar(conta.refresh_token_cifrado).catch(() => ''))
    }
    await sb.from('google_conta').delete().eq('pessoa_id', pessoa.id)
    await sb.rpc('_calendario_reavaliar', { p_agregado_id: pessoa.agregado_id })
    return json({ ok: true })
  }

  return json({ erro: 'acao' }, 400)
})
