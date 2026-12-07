import type { Quem } from '../recorrencia/motor'

export type Destino = 'nuno' | 'rita' | 'casa'

/** Regra de destino (secção 8): Nuno → Google do Nuno; Rita → da Rita; o resto → «Casa». */
export const destinoDe = (quem: Quem): Destino =>
  quem === 'nuno' || quem === 'rita' ? quem : 'casa'

const TEXTO: Record<Destino, string> = {
  nuno: 'Google · Nuno',
  rita: 'Google · Rita',
  casa: '«Casa»',
}

/** "Google · Nuno", "Google · Rita", "«Casa»" */
export const textoDestino = (quem: Quem) => TEXTO[destinoDe(quem)]
