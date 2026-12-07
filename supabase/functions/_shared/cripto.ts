// Cifra dos refresh tokens (AES-256-GCM) e assinatura do "state" do OAuth (HMAC-SHA256).
// Chaves: GOOGLE_TOKEN_CHAVE (32 bytes em base64) e CHAVE_INTERNA.

const te = new TextEncoder()
const td = new TextDecoder()

const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b))
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const b64url = (b: Uint8Array) => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const deB64url = (s: string) => deB64(s.replace(/-/g, '+').replace(/_/g, '/'))

async function chaveAes(): Promise<CryptoKey> {
  const bruta = deB64(Deno.env.get('GOOGLE_TOKEN_CHAVE') ?? '')
  if (bruta.length !== 32) throw new Error('GOOGLE_TOKEN_CHAVE tem de ter 32 bytes em base64')
  return crypto.subtle.importKey('raw', bruta, 'AES-GCM', false, ['encrypt', 'decrypt'])
}

/** "v1:<iv>:<cifra>" */
export async function cifrar(texto: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chaveAes(), te.encode(texto))
  return `v1:${b64(iv)}:${b64(new Uint8Array(c))}`
}

export async function decifrar(guardado: string): Promise<string> {
  const [v, iv, c] = guardado.split(':')
  if (v !== 'v1' || !iv || !c) throw new Error('token cifrado com formato desconhecido')
  const p = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: deB64(iv) },
    await chaveAes(),
    deB64(c),
  )
  return td.decode(p)
}

async function chaveHmac(): Promise<CryptoKey> {
  const k = Deno.env.get('CHAVE_INTERNA')
  if (!k) throw new Error('falta CHAVE_INTERNA')
  return crypto.subtle.importKey('raw', te.encode(k), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ])
}

export async function assinar(dados: unknown): Promise<string> {
  const corpo = te.encode(JSON.stringify(dados))
  const s = await crypto.subtle.sign('HMAC', await chaveHmac(), corpo)
  return `${b64url(corpo)}.${b64url(new Uint8Array(s))}`
}

export async function verificar<T>(token: string): Promise<T | null> {
  const [c, s] = token.split('.')
  if (!c || !s) return null
  const corpo = deB64url(c)
  const ok = await crypto.subtle.verify('HMAC', await chaveHmac(), deB64url(s), corpo)
  return ok ? (JSON.parse(td.decode(corpo)) as T) : null
}

/** Comparação em tempo constante (chave interna no cabeçalho). */
export function iguais(a: string, b: string) {
  const x = te.encode(a)
  const y = te.encode(b)
  if (x.length !== y.length) return false
  let d = 0
  for (let i = 0; i < x.length; i++) d |= x[i]! ^ y[i]!
  return d === 0
}
