import { useState } from 'react'
import { Navigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { entrarComGoogle, useSessao } from '@/core/supabase/sessao-contexto'

function LogoGoogle() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  )
}

/** Mensagem de erro devolvida pelo Supabase no URL (ex.: email fora da lista). */
function erroNoUrl(): string | null {
  const params = new URLSearchParams(window.location.search + '&' + window.location.hash.slice(1))
  const erro = params.get('error_description') ?? params.get('error')
  if (!erro) return null
  if (/acesso|403|signup|not allowed/i.test(erro))
    return 'Esta conta Google não tem acesso ao Cá por Casa.'
  return 'Não foi possível entrar. Tenta outra vez.'
}

export function Entrar() {
  const { sessao, aCarregar } = useSessao()
  const [erro, setErro] = useState<string | null>(erroNoUrl)
  const [aEntrar, setAEntrar] = useState(false)

  if (!aCarregar && sessao) return <Navigate to="/" replace />

  async function entrar() {
    setAEntrar(true)
    setErro(null)
    const { error } = await entrarComGoogle()
    if (error) {
      setErro('Não foi possível entrar. Tenta outra vez.')
      setAEntrar(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 pt-[env(safe-area-inset-top)]">
      <img src="/icone.svg" alt="" className="mb-6 size-20 rounded-[22px]" />
      <h1 className="text-[32px] leading-tight font-extrabold tracking-tight">Cá por Casa</h1>
      <p className="text-muted mt-2">A casa e a família, num só sítio.</p>
      <Button
        size="lg"
        variant="contorno"
        className="mt-10 w-full"
        onClick={entrar}
        disabled={aEntrar}
      >
        <LogoGoogle />
        Entrar com Google
      </Button>
      {erro && (
        <p role="alert" className="text-warn mt-4 text-sm font-medium">
          {erro}
        </p>
      )}
    </main>
  )
}
