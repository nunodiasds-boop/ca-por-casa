import { useEffect, useState, type ReactNode } from 'react'
import { supabase } from './cliente'
import { ContextoSessao, type EstadoSessao } from './sessao-contexto'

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

  return <ContextoSessao.Provider value={estado}>{children}</ContextoSessao.Provider>
}
