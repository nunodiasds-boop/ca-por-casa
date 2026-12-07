import type { Seccao as SeccaoCompra } from '@/core/dados/tipos'

/** Secções do supermercado, por esta ordem (secção 7.2). */
export const SECCOES: { valor: SeccaoCompra; rotulo: string }[] = [
  { valor: 'fruta', rotulo: 'Fruta' },
  { valor: 'legumes', rotulo: 'Legumes' },
  { valor: 'padaria', rotulo: 'Padaria' },
  { valor: 'laticinios', rotulo: 'Laticínios' },
  { valor: 'talho_peixe', rotulo: 'Talho/Peixe' },
  { valor: 'mercearia', rotulo: 'Mercearia' },
  { valor: 'congelados', rotulo: 'Congelados' },
  { valor: 'limpeza', rotulo: 'Limpeza' },
  { valor: 'higiene', rotulo: 'Higiene' },
  { valor: 'bebe', rotulo: 'Bebé' },
  { valor: 'outros', rotulo: 'Outros' },
]
