import { create } from 'zustand'
import type { CamposItem } from '@/core/dados/tipos'

/** Que folha está aberta (escrita livre, formulário, detalhe). Igual na app e na demonstração. */
export const useFolhas = create<{
  escrita: boolean
  formulario: { inicial: Partial<CamposItem>; id?: string } | null
  detalhe: string | null
  abrirEscrita: () => void
  abrirFormulario: (inicial?: Partial<CamposItem>, id?: string) => void
  abrirDetalhe: (id: string) => void
  fechar: () => void
}>((set) => ({
  escrita: false,
  formulario: null,
  detalhe: null,
  abrirEscrita: () => set({ escrita: true, formulario: null, detalhe: null }),
  abrirFormulario: (inicial = {}, id) =>
    set({ formulario: { inicial, id }, escrita: false, detalhe: null }),
  abrirDetalhe: (id) => set({ detalhe: id, escrita: false, formulario: null }),
  fechar: () => set({ escrita: false, formulario: null, detalhe: null }),
}))
