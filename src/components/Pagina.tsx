import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronLeft } from 'lucide-react'

/** Estrutura comum de um ecrã: título grande e conteúdo. `voltar` mostra a seta para "Mais". */
export function Pagina({
  titulo,
  subtitulo,
  voltar,
  children,
}: {
  titulo: string
  subtitulo?: ReactNode
  voltar?: string
  children?: ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-[max(env(safe-area-inset-top),16px)]">
      {voltar && (
        <Link
          to={voltar}
          className="min-h-toque text-acc -ml-2 inline-flex items-center gap-1 pr-3 text-[15px] font-semibold"
        >
          <ChevronLeft className="size-5" aria-hidden />
          Mais
        </Link>
      )}
      <header className="pt-2 pb-4">
        {subtitulo && <p className="text-muted text-sm font-medium">{subtitulo}</p>}
        <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">{titulo}</h1>
      </header>
      {children}
    </div>
  )
}

/** Título de secção ("Para hoje", "Agendado"…). */
export function Seccao({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-muted mb-2 text-[13px] font-bold tracking-wide uppercase">{titulo}</h2>
      {children}
    </section>
  )
}

export function Cartao({ children }: { children: ReactNode }) {
  return <div className="rounded-cartao border-line bg-surf border p-4">{children}</div>
}
