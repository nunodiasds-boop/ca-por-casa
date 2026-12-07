import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './cliente'

export interface EstadoSessao {
  sessao: Session | null
  aCarregar: boolean
}

export const ContextoSessao = createContext<EstadoSessao>({ sessao: null, aCarregar: true })

export const useSessao = () => useContext(ContextoSessao)

export function entrarComGoogle() {
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
      queryParams: { prompt: 'select_account' },
    },
  })
}

export const sair = () => supabase.auth.signOut()
