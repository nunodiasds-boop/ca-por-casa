import { format } from 'date-fns'
import type { SupabaseClient } from '@supabase/supabase-js'
import { agoraLisboa } from '../datas'
import type { Database } from '../supabase/database.types'
import { paraCsv } from './csv'
import { criarZip } from './zip'

type Tabela = keyof Database['public']['Tables']

/**
 * Tabelas da exportação (secção 15: "todos os dados"), pela ordem da secção 14.
 * Ficam de fora as que guardam segredos ou estado interno: google_conta, nfc_token,
 * push_subscricao, copia_seguranca. O RLS garante que só sai o agregado de quem exporta.
 */
export const TABELAS_EXPORTAR = [
  'agregado',
  'pessoa',
  'item',
  'item_subpasso',
  'conclusao',
  'pausa',
  'compra_item',
  'receita',
  'receita_ingrediente',
  'receita_opiniao',
  'bebe_atividade',
  'bebe_marco',
  'bebe_registo',
  'bebe_vacina',
  'viagem',
  'viagem_mala',
  'viagem_reserva',
  'mala_modelo_item',
  'guardado',
  'casa_registo',
  'nos_registo',
  'nfc_tag',
  'preferencia',
] as const satisfies readonly Tabela[]

export type Exportacao = Record<(typeof TABELAS_EXPORTAR)[number], Record<string, unknown>[]>

const PAGINA = 1000

/** Lê todas as linhas de todas as tabelas, em páginas de 1000 (limite da API). */
export async function lerTudo(sb: SupabaseClient<Database>): Promise<Exportacao> {
  const resultado = {} as Exportacao
  for (const tabela of TABELAS_EXPORTAR) {
    const linhas: Record<string, unknown>[] = []
    for (let i = 0; ; i += PAGINA) {
      const { data, error } = await sb
        .from(tabela)
        .select('*')
        .order('id')
        .range(i, i + PAGINA - 1)
      if (error) throw new Error(`${tabela}: ${error.message}`)
      linhas.push(...(data as Record<string, unknown>[]))
      if (data.length < PAGINA) break
    }
    resultado[tabela] = linhas
  }
  return resultado
}

const dia = (quando: Date) => format(agoraLisboa(quando), 'yyyy-MM-dd')

export function ficheiroJson(dados: Exportacao, quando = new Date()): File {
  const corpo = {
    app: 'Cá por Casa',
    exportado_em: quando.toISOString(),
    versao: 1,
    tabelas: dados,
  }
  return new File([JSON.stringify(corpo, null, 2)], `ca-por-casa-${dia(quando)}.json`, {
    type: 'application/json',
  })
}

/** Um CSV por tabela, juntos num .zip. */
export function ficheiroCsv(dados: Exportacao, quando = new Date()): File {
  const zip = criarZip(
    TABELAS_EXPORTAR.map((t) => ({ nome: `${t}.csv`, conteudo: paraCsv(dados[t]) })),
    agoraLisboa(quando),
  )
  return new File([zip], `ca-por-casa-${dia(quando)}-csv.zip`, { type: 'application/zip' })
}
