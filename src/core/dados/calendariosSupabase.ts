import { useEffect, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase/cliente'
import { INTERRUPTORES_POR_DEFEITO, type Interruptores } from '../calendario/regras'
import type { Calendarios } from './tipos'

const falhou = (error: { message: string } | null) => {
  if (error) throw new Error(error.message)
}

async function chamarOAuth(acao: 'iniciar' | 'desligar') {
  const { data, error } = await supabase.functions.invoke<{ url?: string }>('google-oauth', {
    body: { acao, volta: '/agenda' },
  })
  if (error) throw error
  return data
}

/** Calendários Google: estado das ligações, interruptores e ações (secção 7.3). */
export function useCalendariosSupabase(ativo: boolean): Calendarios {
  const qc = useQueryClient()

  const ligacoes = useQuery({
    queryKey: ['calendarios'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('estado_calendarios')
      falhou(error)
      return data ?? []
    },
  })
  const agregado = useQuery({
    queryKey: ['agregado'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase.from('agregado').select('id, calendario_json').single()
      falhou(error)
      return data!
    },
  })

  // A ligação e a leitura do «Casa» acontecem no servidor: o estado vem do Realtime de item
  // (eventos novos) e de uma nova leitura ao voltar à app.
  useEffect(() => {
    if (!ativo) return
    const voltar = () => {
      if (document.visibilityState === 'visible')
        void qc.invalidateQueries({ queryKey: ['calendarios'] })
    }
    document.addEventListener('visibilitychange', voltar)
    return () => document.removeEventListener('visibilitychange', voltar)
  }, [ativo, qc])

  return useMemo<Calendarios>(() => {
    const interruptores: Interruptores = {
      ...INTERRUPTORES_POR_DEFEITO,
      ...((agregado.data?.calendario_json as Partial<Interruptores> | undefined) ?? {}),
    }
    return {
      ligacoes: ligacoes.data ?? [],
      interruptores,
      ligar: async () => {
        const r = await chamarOAuth('iniciar')
        if (!r?.url) throw new Error('sem_url')
        window.location.assign(r.url)
      },
      desligar: async () => {
        await chamarOAuth('desligar')
        await qc.invalidateQueries({ queryKey: ['calendarios'] })
      },
      definirInterruptor: async (chave, ligado) => {
        if (!agregado.data) return
        const novo = { ...interruptores, [chave]: ligado }
        qc.setQueryData(['agregado'], { ...agregado.data, calendario_json: novo })
        const { error } = await supabase
          .from('agregado')
          .update({ calendario_json: novo })
          .eq('id', agregado.data.id)
        if (error) await qc.invalidateQueries({ queryKey: ['agregado'] })
        falhou(error)
      },
      sincronizar: async () => {
        const { error } = await supabase.rpc('pedir_sincronizacao')
        falhou(error)
        // A leitura demora uns segundos; os eventos novos chegam pelo Realtime.
        setTimeout(() => void qc.invalidateQueries({ queryKey: ['calendarios'] }), 4000)
      },
    }
  }, [ligacoes.data, agregado.data, qc])
}
