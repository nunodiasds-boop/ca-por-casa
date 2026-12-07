import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { criarConta, entrar, useSessao } from '@/core/supabase/sessao-contexto'
import { mensagemErro } from './mensagens'

type Modo = 'entrar' | 'criar'

function erroNoUrl(): string | null {
  const params = new URLSearchParams(window.location.search + '&' + window.location.hash.slice(1))
  const erro = params.get('error_description') ?? params.get('error')
  return erro ? mensagemErro(erro) : null
}

const campo =
  'min-h-toque w-full rounded-[14px] border border-line bg-surf px-4 text-[16px] text-ink placeholder:text-muted focus:border-acc focus:outline-none'

export function Entrar() {
  const { sessao, aCarregar } = useSessao()
  const [modo, setModo] = useState<Modo>('entrar')
  const [email, setEmail] = useState('')
  const [palavraPasse, setPalavraPasse] = useState('')
  const [erro, setErro] = useState<string | null>(erroNoUrl)
  const [aviso, setAviso] = useState<string | null>(null)
  const [aEnviar, setAEnviar] = useState(false)

  if (!aCarregar && sessao) return <Navigate to="/" replace />

  async function submeter(e: FormEvent) {
    e.preventDefault()
    setAEnviar(true)
    setErro(null)
    setAviso(null)
    if (modo === 'entrar') {
      const { error } = await entrar(email, palavraPasse)
      if (error) setErro(mensagemErro(error))
    } else {
      const { data, error } = await criarConta(email, palavraPasse)
      if (error) setErro(mensagemErro(error))
      else if (!data.session)
        setAviso('Conta criada. Confirma o email na mensagem que te enviámos e depois entra.')
    }
    setAEnviar(false)
  }

  const criar = modo === 'criar'

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 pt-[env(safe-area-inset-top)]">
      <img src="/icone.svg" alt="" className="mb-6 size-20 rounded-[22px]" />
      <h1 className="text-[32px] leading-tight font-extrabold tracking-tight">Cá por Casa</h1>
      <p className="text-muted mt-2">A casa e a família, num só sítio.</p>

      <form onSubmit={submeter} className="mt-10 flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Email
          <input
            className={campo}
            type="email"
            name="email"
            autoComplete="username"
            inputMode="email"
            autoCapitalize="none"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Palavra-passe
          <input
            className={campo}
            type="password"
            name="password"
            autoComplete={criar ? 'new-password' : 'current-password'}
            minLength={8}
            required
            value={palavraPasse}
            onChange={(e) => setPalavraPasse(e.target.value)}
          />
        </label>
        <Button type="submit" size="lg" className="mt-3 w-full" disabled={aEnviar}>
          {criar ? 'Criar conta' : 'Entrar'}
        </Button>
      </form>

      {erro && (
        <p role="alert" className="text-warn mt-4 text-sm font-medium">
          {erro}
        </p>
      )}
      {aviso && (
        <p role="status" className="text-acc mt-4 text-sm font-medium">
          {aviso}
        </p>
      )}

      <Button
        variant="fantasma"
        className="text-acc mt-4"
        onClick={() => {
          setModo(criar ? 'entrar' : 'criar')
          setErro(null)
          setAviso(null)
        }}
      >
        {criar ? 'Já tenho conta' : 'Primeira vez? Criar conta'}
      </Button>
    </main>
  )
}
