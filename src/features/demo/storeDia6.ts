import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { hojeEmLisboa } from '@/core/recorrencia'
import {
  NOTIFICACOES_POR_DEFEITO,
  type PreferenciasNotificacoes,
} from '@/core/notificacoes/resumos'
import type { EstadoPush, TokenNfc } from '@/core/dados/tipos'
import { gerarDemo6, type DadosDemo6 } from './dadosDia6'

/** Estado fictício do Dia 6 (separado do resto da demonstração para não crescer demais). */
export interface EstadoDemo6 extends DadosDemo6 {
  feriasAutomatico: boolean
  /** Pausas automáticas desligadas à mão ("Desligar" em Hoje): viagem → novo fim. */
  feriasFim: Record<string, string>
  notificacoes: PreferenciasNotificacoes
  push: EstadoPush
  token: TokenNfc | null
  mudar: (p: Partial<EstadoDemo6> | ((s: EstadoDemo6) => Partial<EstadoDemo6>)) => void
  repor: () => void
}

function inicial() {
  return {
    ...gerarDemo6(hojeEmLisboa()),
    feriasAutomatico: true,
    feriasFim: {},
    notificacoes: NOTIFICACOES_POR_DEFEITO,
    push: 'desligada' as EstadoPush,
    token: null,
  }
}

export const useDemo6 = create<EstadoDemo6>()(
  persist(
    (set) => ({
      ...inicial(),
      mudar: (p) => set(p),
      repor: () => set(inicial()),
    }),
    { name: 'cpc-demo-6', version: 1, migrate: () => inicial() as never },
  ),
)
