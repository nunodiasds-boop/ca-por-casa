import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../supabase/database.types'
import { adiar, tratar, type ChavePessoa, type ItemMotor, type Origem } from '../recorrencia/motor'
import { hojeEmLisboa } from '../recorrencia/datas'

type Cliente = SupabaseClient<Database>
type ItemComId = ItemMotor & { id: string }

/** O item mudou entre a leitura e o toque (o outro já tratou ou adiou). */
export class ItemAlterado extends Error {
  constructor() {
    super('item_alterado')
  }
}

const erro = (e: { message: string } | null) => {
  if (!e) return
  if (e.message.includes('item_alterado') || e.message.includes('item_ja_concluido'))
    throw new ItemAlterado()
  throw new Error(e.message)
}

/** Calcula a próxima data com o motor e grava de forma atómica. Devolve a conclusão (para o Desfazer). */
export async function tratarNoServidor(
  supabase: Cliente,
  item: ItemComId,
  quem: ChavePessoa | null,
  { agora = new Date(), origem = 'app' as Origem } = {},
) {
  const r = tratar(item, { quem, agora, origem })
  // A função aceita null nestes argumentos; o gerador de tipos (CLI 3) marca-os como obrigatórios.
  const { data, error } = await supabase.rpc('tratar_item', {
    p_item_id: item.id,
    p_esperado_proxima_data: item.proxima_data as string,
    p_esperado_adiado_para: item.adiado_para as string,
    p_nova_proxima_data: r.item.proxima_data as string,
    p_novo_proximo_quem: r.item.proximo_quem as ChavePessoa,
    p_origem: origem,
  })
  erro(error)
  return data!
}

export async function desfazerNoServidor(supabase: Cliente, conclusaoId: string) {
  const { data, error } = await supabase.rpc('desfazer_conclusao', { p_conclusao_id: conclusaoId })
  erro(error)
  return data!
}

/** Adiar N dias (só este ciclo), com a mesma guarda contra toques simultâneos. */
export async function adiarNoServidor(
  supabase: Cliente,
  item: ItemComId,
  dias: number,
  agora = new Date(),
) {
  const { adiado_para } = adiar(item, dias, hojeEmLisboa(agora))
  let pedido = supabase.from('item').update({ adiado_para }).eq('id', item.id)
  pedido =
    item.proxima_data === null
      ? pedido.is('proxima_data', null)
      : pedido.eq('proxima_data', item.proxima_data)
  pedido =
    item.adiado_para === null
      ? pedido.is('adiado_para', null)
      : pedido.eq('adiado_para', item.adiado_para)
  const { data, error } = await pedido.select('id')
  erro(error)
  if (!data?.length) throw new ItemAlterado()
}
