// Pré-visualização de links (secção 7.7): título, imagem, descrição e site, lidos das meta tags
// Open Graph / Twitter / <title>. Puro: usado pela Edge Function "preview-link" e testado com Vitest.

export interface Preview {
  titulo: string | null
  imagem: string | null
  descricao: string | null
  site: string | null
}

const ENTIDADES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

export function descodificar(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n: string) => ENTIDADES[n.toLowerCase()] ?? m)
}

const limpar = (s: string | undefined | null, max: number) => {
  const t = s ? descodificar(s).replace(/\s+/g, ' ').trim() : ''
  return t ? t.slice(0, max) : null
}

/** Atributos de uma tag (<meta property="og:title" content="…">). */
function atributos(tag: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of tag.matchAll(/([a-zA-Z:_-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    out[m[1]!.toLowerCase()] = m[3] ?? m[4] ?? m[5] ?? ''
  }
  return out
}

/** Só endereços http(s) públicos: nada de localhost nem redes privadas (a função corre no servidor). */
export function urlPublico(texto: string): URL | null {
  let u: URL
  try {
    u = new URL(texto.trim())
  } catch {
    return null
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
  if (u.username || u.password) return null
  const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (
    h === 'localhost' ||
    h.endsWith('.localhost') ||
    h.endsWith('.local') ||
    h.endsWith('.internal')
  )
    return null
  if (!h.includes('.') && !h.includes(':')) return null
  const ip4 = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(h)
  if (ip4) {
    const [a, b] = [Number(ip4[1]), Number(ip4[2])]
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    )
      return null
  }
  if (h.includes(':')) return null // IPv6 literal: não vale a pena arriscar
  return u
}

export function lerPreview(html: string, base: string): Preview {
  const cabeca = html.slice(0, 300_000)
  const meta: Record<string, string> = {}
  for (const m of cabeca.matchAll(/<meta\b[^>]*>/gi)) {
    const a = atributos(m[0])
    const nome = (a.property ?? a.name ?? '').toLowerCase()
    if (nome && a.content !== undefined && !(nome in meta)) meta[nome] = a.content
  }
  const titulo =
    meta['og:title'] ?? meta['twitter:title'] ?? /<title[^>]*>([^<]*)<\/title>/i.exec(cabeca)?.[1]
  let imagem: string | null =
    meta['og:image:secure_url'] ?? meta['og:image'] ?? meta['twitter:image'] ?? null
  if (imagem) {
    try {
      const u = new URL(descodificar(imagem), base)
      imagem = u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
    } catch {
      imagem = null
    }
  }
  let site = meta['og:site_name'] ?? null
  if (!site) {
    try {
      site = new URL(base).hostname.replace(/^www\./, '')
    } catch {
      site = null
    }
  }
  return {
    titulo: limpar(titulo, 200),
    imagem,
    descricao: limpar(
      meta['og:description'] ?? meta.description ?? meta['twitter:description'],
      300,
    ),
    site: limpar(site, 80),
  }
}

/** Partilha do telemóvel (Web Share Target): o link pode vir em url, em text ou nos dois. */
export function lerPartilha(p: {
  title?: string | null
  text?: string | null
  url?: string | null
}) {
  const texto = [p.url, p.text, p.title].filter(Boolean).join(' ')
  const link = /https?:\/\/[^\s<>"]+/i.exec(texto)?.[0]?.replace(/[).,;!?]+$/, '') ?? null
  const semLink = (s: string | null | undefined) =>
    s
      ? s
          .replace(/https?:\/\/[^\s<>"]+/gi, '')
          .replace(/\s+/g, ' ')
          .trim()
      : ''
  const titulo = semLink(p.title) || semLink(p.text) || null
  return { link, titulo: titulo ? titulo.slice(0, 200) : null }
}
