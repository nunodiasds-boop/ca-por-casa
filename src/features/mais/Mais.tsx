import { Link } from 'react-router'
import { ChevronRight, FlaskConical } from 'lucide-react'
import { Pagina } from '@/components/Pagina'
import { MODULOS_MAIS } from './modulos'

export function Mais() {
  return (
    <Pagina titulo="Mais">
      <ul className="rounded-cartao border-line bg-surf overflow-hidden border">
        {MODULOS_MAIS.map(({ para, titulo, Icone }) => (
          <li key={para} className="border-line border-b last:border-b-0">
            <Link
              to={para}
              className="flex min-h-14 items-center gap-3 px-4 text-[16px] font-semibold"
            >
              <span className="bg-soft text-acc flex size-9 items-center justify-center rounded-full">
                <Icone className="size-5" aria-hidden />
              </span>
              <span className="flex-1">{titulo}</span>
              <ChevronRight className="text-muted size-5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {/* Demonstração com dados fictícios durante o sprint; sai no Dia 7. */}
      <Link
        to="/demo"
        className="rounded-cartao border-line text-muted mt-6 flex min-h-14 items-center gap-3 border border-dashed px-4 text-[15px] font-semibold"
      >
        <FlaskConical className="size-5" aria-hidden />
        <span className="flex-1">Demonstração (dados fictícios)</span>
        <ChevronRight className="size-5" aria-hidden />
      </Link>
    </Pagina>
  )
}
