import { createContext, useContext } from 'react'
import type { Dados } from './tipos'

export const ContextoDados = createContext<Dados | null>(null)

export function useDados(): Dados {
  const d = useContext(ContextoDados)
  if (!d) throw new Error('useDados fora de um fornecedor de dados')
  return d
}
