import type { Interpretacao } from '@/core/parser/parser'
import type { CamposItem } from '@/core/dados/tipos'

/** Os 3 exemplos da secção 6. */
export const EXEMPLOS = [
  'Pagar água dia 3 todos os meses, Rita',
  'Mudar filtro da água de 6 em 6 meses',
  'Dentista do Nuno quinta às 15h',
]

export const camposDe = (r: Interpretacao): Partial<CamposItem> => ({
  titulo: r.titulo,
  tipo: r.tipo,
  periodicidade: r.periodicidade,
  rrule: r.rrule,
  modo: r.modo,
  janela_dias: r.janela_dias,
  proxima_data: r.proxima_data,
  hora: r.hora,
  quem: r.quem,
  para_calendario: r.para_calendario,
})
