import { useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase/cliente'
import type { ChavePessoa, Pessoa } from '../pessoas/pessoas'
import type { Receita, Receitas } from './tipos'
import { caminhoMiniatura } from '../fotos/fotos'

const falhou = (error: { message: string } | null) => {
  if (error) throw new Error(error.message)
}

const CAMPOS =
  'id, titulo, link, fonte, notas, etiquetas, foto_path, criado_em, receita_ingrediente(texto, ordem), receita_opiniao(pessoa_id, valor)'

/** Receitas (secção 7.4): ingredientes e a opinião de cada pessoa. */
export function useReceitasSupabase(
  ativo: boolean,
  eu: Pessoa | null,
  chavePorId: Map<string, ChavePessoa>,
): Receitas {
  const qc = useQueryClient()
  const consulta = useQuery({
    queryKey: ['receitas'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase.from('receita').select(CAMPOS)
      falhou(error)
      return data!
    },
  })

  const lista = useMemo<Receita[]>(
    () =>
      (consulta.data ?? []).map(({ receita_ingrediente, receita_opiniao, ...r }) => ({
        ...r,
        ingredientes: [...receita_ingrediente]
          .sort((a, b) => a.ordem - b.ordem)
          .map((i) => i.texto),
        opinioes: Object.fromEntries(
          receita_opiniao.flatMap((o) => {
            const chave = chavePorId.get(o.pessoa_id)
            return chave ? [[chave, o.valor]] : []
          }),
        ),
      })),
    [consulta.data, chavePorId],
  )

  return useMemo<Receitas>(() => {
    const recarregar = () => qc.invalidateQueries({ queryKey: ['receitas'] })
    return {
      lista,
      aCarregar: consulta.isLoading,
      guardar: async ({ ingredientes, ...campos }, id) => {
        let receitaId = id
        if (id) {
          const { error } = await supabase.from('receita').update(campos).eq('id', id)
          falhou(error)
          const r = await supabase.from('receita_ingrediente').delete().eq('receita_id', id)
          falhou(r.error)
        } else {
          const { data, error } = await supabase
            .from('receita')
            .insert(campos)
            .select('id')
            .single()
          falhou(error)
          receitaId = data!.id
        }
        if (ingredientes.length) {
          const { error } = await supabase
            .from('receita_ingrediente')
            .insert(ingredientes.map((texto, ordem) => ({ receita_id: receitaId!, texto, ordem })))
          falhou(error)
        }
        await recarregar()
        return receitaId!
      },
      apagar: async (id) => {
        const foto = lista.find((r) => r.id === id)?.foto_path
        const { error } = await supabase.from('receita').delete().eq('id', id)
        falhou(error)
        if (foto) await supabase.storage.from('fotos').remove([foto, caminhoMiniatura(foto)])
        await recarregar()
      },
      opinar: async (receitaId, valor) => {
        if (!eu) return
        const { error } =
          valor === null
            ? await supabase
                .from('receita_opiniao')
                .delete()
                .eq('receita_id', receitaId)
                .eq('pessoa_id', eu.id)
            : await supabase
                .from('receita_opiniao')
                .upsert(
                  { receita_id: receitaId, pessoa_id: eu.id, valor },
                  { onConflict: 'receita_id,pessoa_id' },
                )
        falhou(error)
        await recarregar()
      },
    }
  }, [qc, lista, consulta.isLoading, eu])
}
