// NFC (secção 11): tokens pessoais, autocolantes e a resposta do endpoint. Puro: usado pela app,
// pela Edge Function "nfc" (através de nucleo.gen.js) e testado com Vitest.

/** Uma segunda leitura do mesmo autocolante pela mesma pessoa, dentro deste tempo, é ignorada. */
export const JANELA_NFC_MIN = 10

/** Prefixo dos tokens (ajuda a reconhecê-los num atalho). */
const PREFIXO = 'cpc_'

/** Token pessoal novo: 32 bytes aleatórios em hexadecimal. Mostra-se uma vez; guarda-se o hash. */
export function novoToken(): string {
  const b = crypto.getRandomValues(new Uint8Array(32))
  return PREFIXO + Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
}

/** SHA-256 do token em hexadecimal (o que fica em nfc_token.hash). */
export async function hashToken(token: string): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token.trim()))
  return Array.from(new Uint8Array(h), (x) => x.toString(16).padStart(2, '0')).join('')
}

/** "Filtro do exaustor" → "filtro-do-exaustor" (o slug aceite pela base de dados). */
export function slugDe(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
}

export const slugValido = (s: string) => /^[a-z0-9-]{1,40}$/.test(s)

/** A última leitura foi há menos de 10 minutos? */
export function leituraRepetida(ultima: string | null, agora: Date): boolean {
  if (!ultima) return false
  const idade = agora.getTime() - Date.parse(ultima)
  return idade >= 0 && idade < JANELA_NFC_MIN * 60_000
}

export interface RespostaNfc {
  ok: boolean
  mensagem: string
}

/** Resposta do endpoint (aparece na notificação do atalho). */
export const respostaNfc = {
  tratado: (titulo: string): RespostaNfc => ({ ok: true, mensagem: `${titulo}: tratado` }),
  repetida: (titulo: string): RespostaNfc => ({
    ok: true,
    mensagem: `${titulo}: já estava tratado há instantes`,
  }),
  semTag: (): RespostaNfc => ({ ok: false, mensagem: 'Este autocolante não está associado' }),
  semToken: (): RespostaNfc => ({ ok: false, mensagem: 'Token inválido ou revogado' }),
  alterado: (titulo: string): RespostaNfc => ({
    ok: false,
    mensagem: `${titulo}: mudou entretanto, tenta outra vez`,
  }),
}

/** URL do autocolante (forma B): /t/:slug */
export const urlAutocolante = (origem: string, slug: string) =>
  `${origem.replace(/\/$/, '')}/t/${slug}`
