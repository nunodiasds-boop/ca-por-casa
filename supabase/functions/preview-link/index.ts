// Pré-visualização de um link (secção 7.7): POST { url } com a sessão da app → { titulo, imagem,
// descricao, site }. A app guarda o resultado em guardado.preview_json; a imagem fica como URL
// (não vai para o Storage).
// verify_jwt = false: a sessão é verificada aqui (CORS e OPTIONS sem JWT).

import { lerPreview, urlPublico } from '../_shared/nucleo.gen.js'
import { CORS, json } from '../_shared/supabase.ts'
import { pessoaDaSessao } from '../_shared/sessao.ts'

const MAX_BYTES = 600_000
const TEMPO_MS = 8000

async function lerHtml(url: URL): Promise<{ html: string; final: string }> {
  let atual = url
  for (let saltos = 0; saltos < 5; saltos++) {
    const r = await fetch(atual, {
      redirect: 'manual',
      signal: AbortSignal.timeout(TEMPO_MS),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CaPorCasaPreview/1.0)',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'pt-PT,pt;q=0.9,en;q=0.5',
      },
    })
    const destino = r.headers.get('location')
    if (r.status >= 300 && r.status < 400 && destino) {
      const seguinte = urlPublico(new URL(destino, atual).href)
      if (!seguinte) throw new Error('redirecionamento_recusado')
      atual = seguinte
      continue
    }
    if (!r.ok) throw new Error(`http_${r.status}`)
    if (!(r.headers.get('content-type') ?? '').includes('html')) {
      return { html: '', final: atual.href }
    }
    const leitor = r.body!.getReader()
    const partes: Uint8Array[] = []
    let total = 0
    while (total < MAX_BYTES) {
      const { done, value } = await leitor.read()
      if (done) break
      partes.push(value)
      total += value.length
    }
    void leitor.cancel().catch(() => undefined)
    const tudo = new Uint8Array(total)
    let i = 0
    for (const p of partes) {
      tudo.set(p, i)
      i += p.length
    }
    return { html: new TextDecoder().decode(tudo), final: atual.href }
  }
  throw new Error('demasiados_redirecionamentos')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (!(await pessoaDaSessao(req))) return json({ erro: 'nao_autorizado' }, 401)
  const { url } = (await req.json().catch(() => ({}))) as { url?: string }
  const alvo = typeof url === 'string' ? urlPublico(url) : null
  if (!alvo) return json({ erro: 'url_invalido' }, 400)
  try {
    const { html, final } = await lerHtml(alvo)
    return json(lerPreview(html, final))
  } catch (e) {
    console.error('preview-link', alvo.href, e)
    return json({
      titulo: null,
      imagem: null,
      descricao: null,
      site: alvo.hostname.replace(/^www\./, ''),
    })
  }
})
