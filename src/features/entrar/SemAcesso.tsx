import { Button } from '@/components/ui/button'
import { sair } from '@/core/supabase/sessao-contexto'

export function SemAcesso() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <h1 className="text-2xl font-extrabold">Sem acesso</h1>
      <p className="text-muted mt-2">Esta conta Google não tem acesso ao Cá por Casa.</p>
      <Button className="mt-8" variant="contorno" onClick={() => sair()}>
        Sair
      </Button>
    </main>
  )
}
