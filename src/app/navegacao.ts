import { createContext, useContext } from 'react'
import { useNavigate } from 'react-router'

export type Destino = 'hoje' | 'tarefas' | 'compras'

/** Na demonstração, "ir para Tarefas" muda o separador em vez de sair da página. */
export const ContextoNavegacao = createContext<((d: Destino) => void) | null>(null)

const ROTA: Record<Destino, string> = { hoje: '/', tarefas: '/tarefas', compras: '/compras' }

export function useIrPara() {
  const navegar = useNavigate()
  const proprio = useContext(ContextoNavegacao)
  return proprio ?? ((d: Destino) => navegar(ROTA[d]))
}
