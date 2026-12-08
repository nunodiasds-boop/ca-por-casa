import { describe, expect, it } from 'vitest'
import {
  cabecalhoVapid,
  deB64url,
  derivar,
  encriptar,
  enviar,
  paraB64url,
  type ChavesVapid,
} from './webpush'

const te = new TextEncoder()
const buf = (b: Uint8Array) => b as Uint8Array<ArrayBuffer>

/** O que o telemóvel faz: chaves da subscrição (p256dh + auth). */
async function telemovel() {
  const par = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, [
    'deriveBits',
  ])) as CryptoKeyPair
  const publica = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey))
  const auth = crypto.getRandomValues(new Uint8Array(16))
  return {
    par,
    publica,
    auth,
    sub: {
      endpoint: 'https://web.push.apple.com/QGuQyavXutnMH',
      chaves: { p256dh: paraB64url(publica), auth: paraB64url(auth) },
    },
  }
}

/** Desencripta como o browser (RFC 8291), para confirmar o que o servidor manda. */
async function desencriptar(t: Awaited<ReturnType<typeof telemovel>>, corpo: Uint8Array) {
  const sal = corpo.slice(0, 16)
  const rs = new DataView(corpo.buffer, corpo.byteOffset + 16, 4).getUint32(0)
  const idlen = corpo[20]!
  const publicaAs = corpo.slice(21, 21 + idlen)
  const cifrado = corpo.slice(21 + idlen)
  const chaveAs = await crypto.subtle.importKey(
    'raw',
    buf(publicaAs),
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  )
  const segredo = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: chaveAs }, t.par.privateKey, 256),
  )
  const { cek, nonce } = await derivar(segredo, t.auth, t.publica, publicaAs, sal)
  const k = await crypto.subtle.importKey('raw', buf(cek), 'AES-GCM', false, ['decrypt'])
  const claro = new Uint8Array(
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf(nonce) }, k, buf(cifrado)),
  )
  let fim = claro.length - 1
  while (claro[fim] === 0) fim--
  return {
    rs,
    idlen,
    delimitador: claro[fim],
    texto: new TextDecoder().decode(claro.slice(0, fim)),
  }
}

async function chavesVapid(): Promise<ChavesVapid> {
  const par = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ])) as CryptoKeyPair
  const jwk = await crypto.subtle.exportKey('jwk', par.privateKey)
  const publica = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey))
  return { publica: paraB64url(publica), privada: jwk.d!, assunto: 'mailto:casa@exemplo.invalid' }
}

describe('Web Push: encriptação aes128gcm (RFC 8291)', () => {
  it('o telemóvel consegue ler a mensagem', async () => {
    const t = await telemovel()
    const msg = JSON.stringify({ titulo: 'Bom dia, Rita', corpo: '3 coisas para hoje' })
    const corpo = await encriptar(t.sub, te.encode(msg))
    const r = await desencriptar(t, corpo)
    expect(r.rs).toBe(4096)
    expect(r.idlen).toBe(65)
    expect(r.delimitador).toBe(2)
    expect(r.texto).toBe(msg)
  })

  it('recusa subscrições com chaves erradas', async () => {
    await expect(
      encriptar({ endpoint: 'https://x', chaves: { p256dh: 'abc', auth: 'abc' } }, te.encode('x')),
    ).rejects.toThrow('subscricao_invalida')
  })
})

describe('Web Push: VAPID (RFC 8292)', () => {
  it('JWT assinado com a chave privada, para a origem do serviço de push', async () => {
    const v = await chavesVapid()
    const agora = Date.UTC(2026, 11, 8, 8, 1)
    const h = await cabecalhoVapid('https://web.push.apple.com/abc/def', v, agora)
    const [, jwt, k] = /^vapid t=([^,]+), k=(.+)$/.exec(h)!
    expect(k).toBe(v.publica)
    const [cab, claims, assinatura] = jwt!.split('.') as [string, string, string]
    expect(JSON.parse(new TextDecoder().decode(deB64url(claims)))).toEqual({
      aud: 'https://web.push.apple.com',
      exp: agora / 1000 + 12 * 3600,
      sub: 'mailto:casa@exemplo.invalid',
    })
    const publica = await crypto.subtle.importKey(
      'raw',
      buf(deB64url(v.publica)),
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify'],
    )
    const ok = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      publica,
      buf(deB64url(assinatura)),
      buf(te.encode(`${cab}.${claims}`)),
    )
    expect(ok).toBe(true)
  })

  it('envio: cabeçalhos certos; 410 = subscrição expirada', async () => {
    const v = await chavesVapid()
    const t = await telemovel()
    let pedido: RequestInit | undefined
    const falso = (async (_url: string, init: RequestInit) => {
      pedido = init
      return new Response(null, { status: 410 })
    }) as unknown as typeof fetch
    const r = await enviar(t.sub, { titulo: 'a', corpo: 'b' }, v, falso)
    expect(r).toBe('expirada')
    const h = pedido!.headers as Record<string, string>
    expect(h['Content-Encoding']).toBe('aes128gcm')
    expect(h.TTL).toBe('43200')
    expect(h.Authorization).toMatch(/^vapid t=/)
  })
})
