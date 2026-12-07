import { create } from 'zustand'

export type FiltroTipo = 'todas' | 'tarefas' | 'contas'

export const useFiltroTipo = create<{ tipo: FiltroTipo; definir: (t: FiltroTipo) => void }>(
  (set) => ({
    tipo: 'todas',
    definir: (tipo) => set({ tipo }),
  }),
)
