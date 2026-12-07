import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './cliente'

export interface EstadoSessao {
  sessao: Session | null
  aCarregar: boolean
}

export const ContextoSessao = createContext<EstadoSessao>({ sessao: null, aCarregar: true })

export const useSessao = () => useContext(ContextoSessao)

export const entrar = (email: string, palavraPasse: string) =>
  supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: palavraPasse })

/** Só funciona para os emails em `pessoa` (hook before_user_created). */
export const criarConta = (email: string, palavraPasse: string) =>
  supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password: palavraPasse,
    options: { emailRedirectTo: `${window.location.origin}/` },
  })

export const sair = () => supabase.auth.signOut()
