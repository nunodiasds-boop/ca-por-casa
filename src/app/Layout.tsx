import { Navigate, Outlet, useLocation } from 'react-router'
import { BarraInferior } from './BarraInferior'
import { BotaoAdicionar } from './BotaoAdicionar'
import { AvisoAtualizacao } from './AvisoAtualizacao'
import { useSessao } from '@/core/supabase/sessao-contexto'
import { usePessoas } from '@/core/pessoas/pessoas'
import { SemAcesso } from '@/features/entrar/SemAcesso'
import { Carregar } from '@/components/Carregar'
import { DadosSupabase } from '@/core/dados/DadosSupabase'
import { Folhas } from './Folhas'

const COM_BOTAO_MAIS = ['/', '/tarefas', '/compras', '/agenda']

/** Layout autenticado: conteúdo, botão + nas 4 abas principais e barra inferior. */
export function Layout() {
  const { sessao, aCarregar } = useSessao()
  const { eu, isLoading, isError } = usePessoas()
  const { pathname } = useLocation()

  if (aCarregar) return <Carregar />
  // Mantém ?error=… / #error=… do regresso do login, para o ecrã Entrar mostrar a causa.
  if (!sessao)
    return <Navigate to={`/entrar${window.location.search}${window.location.hash}`} replace />
  if (isLoading) return <Carregar />
  if (isError || !eu) return <SemAcesso />

  return (
    <DadosSupabase>
      <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+88px)]">
        <Outlet />
        {COM_BOTAO_MAIS.includes(pathname) && <BotaoAdicionar />}
        <BarraInferior caminho={pathname} />
        <AvisoAtualizacao />
      </div>
      {/* Na demonstração, as folhas vêm dos dados fictícios (FonteDemo). */}
      {!pathname.startsWith('/demo') && <Folhas />}
    </DadosSupabase>
  )
}
