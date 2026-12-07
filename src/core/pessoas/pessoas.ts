import { useQuery } from '@tanstack/react-query'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/core/supabase/cliente'
import { useSessao } from '@/core/supabase/sessao-contexto'
import type { Tables } from '@/core/supabase/database.types'

export type Pessoa = Tables<'pessoa'>
export type ChavePessoa = Pessoa['chave']
export type FiltroPessoa = 'todos' | ChavePessoa

/** As duas pessoas do agregado e quem tem sessão. */
export function usePessoas() {
  const { sessao } = useSessao()
  const consulta = useQuery({
    queryKey: ['pessoas', sessao?.user.id],
    enabled: !!sessao,
    queryFn: async () => {
      const { data, error } = await supabase.from('pessoa').select('*').order('chave')
      if (error) throw error
      return data
    },
  })
  const eu = consulta.data?.find((p) => p.user_id === sessao?.user.id) ?? null
  return { ...consulta, pessoas: consulta.data ?? [], eu }
}

/** Filtro Nuno / Rita / Todos, lembrado por dispositivo (ajuste 10). */
export const useFiltroPessoa = create<{
  filtro: FiltroPessoa
  definir: (f: FiltroPessoa) => void
}>()(
  persist((set) => ({ filtro: 'todos', definir: (filtro) => set({ filtro }) }), {
    name: 'cpc-filtro-pessoa',
  }),
)
