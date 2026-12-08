// Cópia de segurança (secção 15): o botão "Fazer agora" de Definições.
//   POST { acao: 'estado' } → { aDecorrer }   (há uma cópia a correr no GitHub?)
//   POST { acao: 'fazer' }  → { aDecorrer }   (dispara o workflow, se não houver uma a correr)
// A data da última cópia lê-se na tabela copia_seguranca (RLS), não aqui.
// Segredos: GITHUB_TOKEN_COPIA (token fine-grained só deste repositório, "Actions: Read and
// write") e GITHUB_REPOSITORIO ("dono/repositorio").

import { CORS, admin, json } from '../_shared/supabase.ts'

const WORKFLOW = 'copia-seguranca.yml'

async function temPessoa(req: Request) {
  const jwt = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!jwt) return false
  const sb = admin()
  const { data } = await sb.auth.getUser(jwt)
  if (!data.user) return false
  const { data: pessoa } = await sb
    .from('pessoa')
    .select('id')
    .eq('user_id', data.user.id)
    .maybeSingle()
  return !!pessoa
}

async function github(caminho: string, init: RequestInit = {}) {
  const token = Deno.env.get('GITHUB_TOKEN_COPIA')
  const repo = Deno.env.get('GITHUB_REPOSITORIO')
  if (!token || !repo) throw new Error('Faltam os segredos GITHUB_TOKEN_COPIA e GITHUB_REPOSITORIO')
  const r = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/${WORKFLOW}${caminho}`,
    {
      ...init,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'ca-por-casa',
        ...init.headers,
      },
    },
  )
  if (!r.ok) throw new Error(`GitHub ${r.status}: ${await r.text()}`)
  return r
}

async function aDecorrer() {
  for (const estado of ['queued', 'in_progress']) {
    const r = await github(`/runs?status=${estado}&per_page=1`)
    const { total_count } = (await r.json()) as { total_count: number }
    if (total_count > 0) return true
  }
  return false
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ erro: 'Método não suportado' }, 405)
  if (!(await temPessoa(req))) return json({ erro: 'Sem sessão' }, 401)

  try {
    const { acao } = (await req.json().catch(() => ({}))) as { acao?: string }
    if (acao === 'estado') return json({ aDecorrer: await aDecorrer() })
    if (acao === 'fazer') {
      if (!(await aDecorrer()))
        await github('/dispatches', {
          method: 'POST',
          body: JSON.stringify({ ref: 'main', inputs: { fotos: false } }),
        })
      return json({ aDecorrer: true })
    }
    return json({ erro: 'Ação desconhecida' }, 400)
  } catch (e) {
    console.error(e)
    return json({ erro: 'Não foi possível falar com o GitHub' }, 502)
  }
})
