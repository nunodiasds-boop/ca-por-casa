import { createClient } from '@supabase/supabase-js'
import { formatInTimeZone } from 'date-fns-tz'
import type { Database } from '../src/core/supabase/database.types'

export const PALAVRA_PASSE = 'e2e-palavra-passe'
/** Prefixo dos dados criados pelos testes (apagados no fim). */
export const PREFIXO = 'E2E'

/** Cliente com a secret key do Supabase local (passa ao lado do RLS). */
export const admin = () =>
  createClient<Database>(process.env.E2E_SUPABASE_URL!, process.env.E2E_SUPABASE_SECRET!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

export const hojeLisboa = (somarDias = 0) =>
  formatInTimeZone(new Date(Date.now() + somarDias * 86_400_000), 'Europe/Lisbon', 'yyyy-MM-dd')

export async function nuno() {
  const { data, error } = await admin()
    .from('pessoa')
    .select('id, agregado_id, email')
    .eq('chave', 'nuno')
    .single()
  if (error) throw error
  return data
}

export async function limpar() {
  const sb = admin()
  await sb.from('item').delete().like('titulo', `${PREFIXO}%`)
  await sb.from('compra_item').delete().like('nome', `${PREFIXO}%`)
}

export const unico = (texto: string) => `${PREFIXO} ${texto} ${Date.now().toString(36)}`
