import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './cliente'

interface EstadoSessao {
  sessao: Session | null
  aCarregar: boolean
}

const Contexto = createContext<EstadoSessao>({ sessao: null, aCarregar: true })

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoSessao>({ sessao: null, aCarregar: true })

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setEstado({ sessao: data.session, aCarregar: false }))
    const { data } = supabase.auth.onAuthStateChange((_evento, sessao) =>
      setEstado({ sessao, aCarregar: false }),
    )
    return () => data.subscription.unsubscribe()
  }, [])

  return <Contexto.Provider value={estado}>{children}</Contexto.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSessao = () => useContext(Contexto)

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
