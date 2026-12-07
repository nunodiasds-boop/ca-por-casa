// Cliente mínimo da Google Calendar API v3 e do OAuth 2.0.

export const ESCOPO = 'https://www.googleapis.com/auth/calendar'
const API = 'https://www.googleapis.com/calendar/v3'

export class ErroGoogle extends Error {
  constructor(
    public estado: number,
    public corpo: string,
  ) {
    super(`Google ${estado}: ${corpo.slice(0, 300)}`)
  }
}

const cliente = () => {
  const id = Deno.env.get('GOOGLE_CLIENT_ID')
  const segredo = Deno.env.get('GOOGLE_CLIENT_SECRET')
  if (!id || !segredo) throw new Error('faltam GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET')
  return { id, segredo }
}

export const redirectUri = () =>
  Deno.env.get('GOOGLE_REDIRECT_URI') ?? `${Deno.env.get('SUPABASE_URL')}/functions/v1/google-oauth`

export function urlAutorizacao(state: string, email?: string) {
  const p = new URLSearchParams({
    client_id: cliente().id,
    redirect_uri: redirectUri(),
    response_type: 'code',
    scope: ESCOPO,
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state,
  })
  if (email) p.set('login_hint', email)
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`
}

async function pedirToken(corpo: Record<string, string>) {
  const { id, segredo } = cliente()
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: segredo, ...corpo }),
  })
  if (!r.ok) throw new ErroGoogle(r.status, await r.text())
  return (await r.json()) as {
    access_token: string
    refresh_token?: string
    scope?: string
    expires_in: number
  }
}

export const trocarCodigo = (code: string) =>
  pedirToken({ code, grant_type: 'authorization_code', redirect_uri: redirectUri() })

export const renovar = (refreshToken: string) =>
  pedirToken({ refresh_token: refreshToken, grant_type: 'refresh_token' })

export async function revogar(token: string) {
  await fetch('https://oauth2.googleapis.com/revoke', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token }),
  }).catch(() => undefined)
}

export async function api<T>(
  accessToken: string,
  caminho: string,
  init: { method?: string; body?: unknown; query?: Record<string, string> } = {},
): Promise<T> {
  const q = init.query ? `?${new URLSearchParams(init.query)}` : ''
  const r = await fetch(`${API}${caminho}${q}`, {
    method: init.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  })
  if (!r.ok) throw new ErroGoogle(r.status, await r.text())
  if (r.status === 204) return undefined as T
  return (await r.json()) as T
}

export const cal = (id: string) => `/calendars/${encodeURIComponent(id)}`
export const evento = (calId: string, evId: string) =>
  `${cal(calId)}/events/${encodeURIComponent(evId)}`
