import {
  Baby,
  Bookmark,
  ChefHat,
  HeartHandshake,
  House,
  Luggage,
  Settings,
  type LucideIcon,
} from 'lucide-react'

/** Módulos de "Mais" (secção 3), por esta ordem. */
export const MODULOS_MAIS: { para: string; titulo: string; Icone: LucideIcon }[] = [
  { para: '/receitas', titulo: 'Receitas', Icone: ChefHat },
  { para: '/bebe', titulo: 'Bebé', Icone: Baby },
  { para: '/ferias', titulo: 'Férias', Icone: Luggage },
  { para: '/guardados', titulo: 'Guardados', Icone: Bookmark },
  { para: '/casa', titulo: 'Casa', Icone: House },
  { para: '/nos', titulo: 'Nós', Icone: HeartHandshake },
  { para: '/definicoes', titulo: 'Definições', Icone: Settings },
]
