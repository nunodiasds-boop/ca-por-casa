import { iguais } from './cripto.ts'
import { admin } from './supabase.ts'

/** Pessoa com sessão na app (Authorization: Bearer <JWT do utilizador>), ou null. */
export async function pessoaDaSessao(req: Request) {
  const jwt = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!jwt) return null
  const sb = admin()
  const { data } = await sb.auth.getUser(jwt)
  if (!data.user) return null
  const { data: pessoa } = await sb
    .from('pessoa')
    .select('id, agregado_id, chave, nome')
    .eq('user_id', data.user.id)
    .maybeSingle()
  return pessoa as { id: string; agregado_id: string; chave: 'nuno' | 'rita'; nome: string } | null
}

/** Pedido do pg_net (Authorization: Bearer <CHAVE_INTERNA>). */
export function chamadaInterna(req: Request): boolean {
  const chave = Deno.env.get('CHAVE_INTERNA') ?? ''
  const recebida = req.headers.get('Authorization')?.replace(/^Bearer /, '') ?? ''
  return !!chave && iguais(recebida, chave)
}
