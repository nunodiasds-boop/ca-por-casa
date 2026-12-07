import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TEMA_POR_DEFEITO, TEMAS, temaEfetivo, type IdTema, type Modo } from './temas'

interface EstadoTema {
  tema: IdTema
  modo: Modo
  definirTema: (t: IdTema) => void
  definirModo: (m: Modo) => void
}

/** Guardado no dispositivo. Mais tarde sincroniza com `preferencia` (tema, modo). */
export const useTema = create<EstadoTema>()(
  persist(
    (set) => ({
      tema: TEMA_POR_DEFEITO,
      modo: 'auto',
      definirTema: (tema) => set({ tema }),
      definirModo: (modo) => set({ modo }),
    }),
    { name: 'cpc-tema' },
  ),
)

const mqEscuro = () => window.matchMedia('(prefers-color-scheme: dark)')

/** Aplica o tema ao <html> (data-tema) e à barra de estado (theme-color). */
export function aplicarTema(tema: IdTema, modo: Modo) {
  const efetivo = temaEfetivo(tema, modo, mqEscuro().matches)
  const raiz = document.documentElement
  raiz.dataset.tema = efetivo
  raiz.style.colorScheme = efetivo === 'noite' ? 'dark' : 'light'
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', TEMAS[efetivo].cores.bg)
}

/** Liga o store ao DOM e reage a mudanças do modo do sistema. */
export function iniciarTema() {
  const aplicar = () => {
    const { tema, modo } = useTema.getState()
    aplicarTema(tema, modo)
  }
  aplicar()
  useTema.subscribe(aplicar)
  mqEscuro().addEventListener('change', aplicar)
}
