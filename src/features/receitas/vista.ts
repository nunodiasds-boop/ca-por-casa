import type { Receita, ValorOpiniao } from '@/core/dados/tipos'

export const TEXTO_OPINIAO: Record<ValorOpiniao, string> = {
  repetir: 'Repetir',
  talvez: 'Talvez',
  nao: 'Não',
}

export type FiltroReceitas = 'todas' | 'repetir' | 'experimentar'

export const FILTROS: { valor: FiltroReceitas; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'repetir', rotulo: 'Para repetir' },
  { valor: 'experimentar', rotulo: 'Por experimentar' },
]

/** Para repetir = os dois disseram "Repetir"; Por experimentar = ninguém deu opinião (secção 7.4). */
export function filtrarReceitas(lista: Receita[], filtro: FiltroReceitas): Receita[] {
  const r = lista.filter((x) => {
    if (filtro === 'repetir') return x.opinioes.nuno === 'repetir' && x.opinioes.rita === 'repetir'
    if (filtro === 'experimentar') return !x.opinioes.nuno && !x.opinioes.rita
    return true
  })
  return r.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt'))
}

/** Uma linha por ingrediente; tira marcadores ("- ", "• ") e linhas vazias. */
export const lerIngredientes = (texto: string) =>
  texto
    .split('\n')
    .map((l) => l.replace(/^\s*[-•*·]\s*/, '').trim())
    .filter(Boolean)

/** "vegetariano, rápido" → ['vegetariano', 'rápido'] (sem repetidos). */
export const lerEtiquetas = (texto: string) => [
  ...new Set(
    texto
      .split(/[,;\n]/)
      .map((e) => e.trim().replace(/^#/, '').toLocaleLowerCase('pt-PT'))
      .filter(Boolean),
  ),
]

/** Link aceitável: http(s). Sem esquema, acrescenta https://. */
export function normalizarLink(texto: string): string | null {
  const t = texto.trim()
  if (!t) return null
  const comEsquema = /^https?:\/\//i.test(t) ? t : `https://${t}`
  try {
    const u = new URL(comEsquema)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null
  } catch {
    return null
  }
}
