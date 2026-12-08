import { createContext, useContext } from 'react'
import { useNavigate } from 'react-router'

export type Destino = 'hoje' | 'tarefas' | 'compras' | 'bebe'

/** Na demonstração, "ir para Tarefas" muda o separador em vez de sair da página. */
export const ContextoNavegacao = createContext<((d: Destino, separador?: string) => void) | null>(
  null,
)

const ROTA: Record<Destino, string> = {
  hoje: '/',
  tarefas: '/tarefas',
  compras: '/compras',
  bebe: '/bebe',
}

export function useIrPara() {
  const navegar = useNavigate()
  const proprio = useContext(ContextoNavegacao)
  return (
    proprio ??
    ((d: Destino, separador?: string) =>
      navegar(separador ? `${ROTA[d]}?separador=${separador}` : ROTA[d]))
  )
}
