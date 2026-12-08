// Web Push (secção 9) só com WebCrypto: VAPID (RFC 8292) e encriptação aes128gcm (RFC 8291).
// Sem dependências, para correr igual no Deno (Edge Functions) e no Node (testes Vitest).

export interface Subscricao {
  endpoint: string
  /** p256dh e auth em base64url, como vêm de PushSubscription.toJSON().keys. */
  chaves: { p256dh: string; auth: string }
}

export interface ChavesVapid {
  /** Chave pública não comprimida (65 bytes) em base64url. Vai também para a app. */
  publica: string
  /** Chave privada (d, 32 bytes) em base64url. Só no servidor. */
  privada: string
  /** "mailto:…" ou "https://…" (pedido pelos serviços de push). */
  assunto: string
}

const te = new TextEncoder()

export function paraB64url(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function deB64url(texto: string): Uint8Array {
  const b64 = texto.replace(/-/g, '+').replace(/_/g, '/')
  const s = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}

export function juntar(...partes: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(partes.reduce((n, p) => n + p.length, 0))
  let i = 0
  for (const p of partes) {
    out.set(p, i)
    i += p.length
  }
  return out
}

const buf = (b: Uint8Array) => b as Uint8Array<ArrayBuffer>

export async function hmac(chave: Uint8Array, dados: Uint8Array): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey(
    'raw',
    buf(chave),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, buf(dados)))
}

/** Derivações comuns ao emissor e ao recetor (RFC 8291, secção 3.4). */
export async function derivar(
  segredoEcdh: Uint8Array,
  auth: Uint8Array,
  publicaUa: Uint8Array,
  publicaAs: Uint8Array,
  sal: Uint8Array,
) {
  const prkChave = await hmac(auth, segredoEcdh)
  const info = juntar(te.encode('WebPush: info\0'), publicaUa, publicaAs, new Uint8Array([1]))
  const ikm = await hmac(prkChave, info)
  const prk = await hmac(sal, ikm)
  const cek = (await hmac(prk, te.encode('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16)
  const nonce = (await hmac(prk, te.encode('Content-Encoding: nonce\0\x01'))).slice(0, 12)
  return { cek, nonce }
}

const TAMANHO_REGISTO = 4096

/** Encripta a mensagem para uma subscrição (um só registo, com o delimitador 0x02). */
export async function encriptar(sub: Subscricao, mensagem: Uint8Array): Promise<Uint8Array> {
  const publicaUa = deB64url(sub.chaves.p256dh)
  const auth = deB64url(sub.chaves.auth)
  if (publicaUa.length !== 65 || auth.length !== 16) throw new Error('subscricao_invalida')
  if (mensagem.length > TAMANHO_REGISTO - 17 - 86) throw new Error('mensagem_grande')

  const par = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, [
    'deriveBits',
  ])) as CryptoKeyPair
  const publicaAs = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey))
  const chaveUa = await crypto.subtle.importKey(
    'raw',
    buf(publicaUa),
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  )
  const segredo = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: chaveUa }, par.privateKey, 256),
  )
  const sal = crypto.getRandomValues(new Uint8Array(16))
  const { cek, nonce } = await derivar(segredo, auth, publicaUa, publicaAs, sal)

  const k = await crypto.subtle.importKey('raw', buf(cek), 'AES-GCM', false, ['encrypt'])
  const cifrado = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: buf(nonce) },
      k,
      buf(juntar(mensagem, new Uint8Array([2]))),
    ),
  )
  const rs = new Uint8Array(4)
  new DataView(rs.buffer).setUint32(0, TAMANHO_REGISTO)
  return juntar(sal, rs, new Uint8Array([publicaAs.length]), publicaAs, cifrado)
}

/** Cabeçalho Authorization do VAPID (JWT ES256 válido 12 h). */
export async function cabecalhoVapid(
  endpoint: string,
  vapid: ChavesVapid,
  agora = Date.now(),
): Promise<string> {
  const publica = deB64url(vapid.publica)
  const jwk: JsonWebKey = {
    kty: 'EC',
    crv: 'P-256',
    d: vapid.privada,
    x: paraB64url(publica.slice(1, 33)),
    y: paraB64url(publica.slice(33, 65)),
    ext: true,
  }
  const chave = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  )
  const json = (o: unknown) => paraB64url(te.encode(JSON.stringify(o)))
  const corpo = `${json({ typ: 'JWT', alg: 'ES256' })}.${json({
    aud: new URL(endpoint).origin,
    exp: Math.floor(agora / 1000) + 12 * 3600,
    sub: vapid.assunto,
  })}`
  // WebCrypto devolve a assinatura como r||s (64 bytes), que é o formato do JWT.
  const assinatura = new Uint8Array(
    await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, chave, buf(te.encode(corpo))),
  )
  return `vapid t=${corpo}.${paraB64url(assinatura)}, k=${vapid.publica}`
}

export interface Notificacao {
  titulo: string
  corpo: string
  /** Para onde a app abre ao tocar (ex.: "/", "/tarefas"). */
  url?: string
  /** Notificações com a mesma etiqueta substituem-se no telemóvel. */
  etiqueta?: string
}

export type ResultadoEnvio = 'enviada' | 'expirada' | 'falhou'

/** Envia uma notificação. "expirada" = a subscrição já não existe (apagar). */
export async function enviar(
  sub: Subscricao,
  n: Notificacao,
  vapid: ChavesVapid,
  pedir: typeof fetch = fetch,
): Promise<ResultadoEnvio> {
  const corpo = await encriptar(sub, te.encode(JSON.stringify(n)))
  const r = await pedir(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: await cabecalhoVapid(sub.endpoint, vapid),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: String(12 * 3600),
      Urgency: 'normal',
    },
    body: buf(corpo),
  })
  if (r.status === 404 || r.status === 410) return 'expirada'
  if (!r.ok) {
    console.error('push', r.status, await r.text().catch(() => ''))
    return 'falhou'
  }
  return 'enviada'
}
