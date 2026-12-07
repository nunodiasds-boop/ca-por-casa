import { NavLink } from 'react-router'
import {
  CalendarDays,
  CircleCheck,
  House,
  Menu,
  ShoppingBasket,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const ABAS: { para: string; rotulo: string; Icone: LucideIcon; fim?: boolean }[] = [
  { para: '/', rotulo: 'Hoje', Icone: House, fim: true },
  { para: '/tarefas', rotulo: 'Tarefas', Icone: CircleCheck },
  { para: '/compras', rotulo: 'Compras', Icone: ShoppingBasket },
  { para: '/agenda', rotulo: 'Agenda', Icone: CalendarDays },
  { para: '/mais', rotulo: 'Mais', Icone: Menu },
]

/** Os módulos de "Mais" contam como a aba Mais. */
const ROTAS_MAIS = [
  '/mais',
  '/receitas',
  '/bebe',
  '/ferias',
  '/guardados',
  '/casa',
  '/nos',
  '/definicoes',
]

export function BarraInferior({ caminho }: { caminho: string }) {
  return (
    <nav
      aria-label="Navegação principal"
      className="border-line bg-surf/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-xl">
        {ABAS.map(({ para, rotulo, Icone, fim }) => {
          const forcarAtivo = para === '/mais' && ROTAS_MAIS.some((r) => caminho.startsWith(r))
          return (
            <li key={para} className="flex-1">
              <NavLink
                to={para}
                end={fim}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
                    isActive || forcarAtivo ? 'text-acc' : 'text-muted',
                  )
                }
              >
                <Icone className="size-6" strokeWidth={2} aria-hidden />
                {rotulo}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
