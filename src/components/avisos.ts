import { create } from 'zustand'

export interface Aviso {
  id: number
  texto: string
  acao?: { rotulo: string; fazer: () => void }
}

let n = 0
export const useAvisos = create<{
  aviso: Aviso | null
  mostrar: (texto: string, acao?: Aviso['acao']) => void
  fechar: (id?: number) => void
}>((set, get) => ({
  aviso: null,
  mostrar: (texto, acao) => set({ aviso: { id: ++n, texto, acao } }),
  fechar: (id) => {
    if (id === undefined || get().aviso?.id === id) set({ aviso: null })
  },
}))
