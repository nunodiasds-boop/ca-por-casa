// Gera um par de chaves VAPID (P-256) para o Web Push (secção 9):
//   pnpm vapid
// A pública vai para VITE_VAPID_PUBLIC_KEY (app) e VAPID_PUBLIC_KEY (Edge Functions);
// a privada só para VAPID_PRIVATE_KEY (segredo das Edge Functions). Nunca para o git.
const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
  'sign',
  'verify',
])
const publica = Buffer.from(await crypto.subtle.exportKey('raw', par.publicKey)).toString(
  'base64url',
)
const { d } = await crypto.subtle.exportKey('jwk', par.privateKey)
console.log(`VAPID_PUBLIC_KEY=${publica}`)
console.log(`VAPID_PRIVATE_KEY=${d}`)
