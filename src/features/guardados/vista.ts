import type { Guardado, TipoGuardado } from '@/core/dados/tipos'

export type FiltroTipo = 'todos' | TipoGuardado

export const TIPOS: { valor: TipoGuardado; rotulo: string; plural: string }[] = [
  { valor: 'link', rotulo: 'Link', plural: 'Links' },
  { valor: 'ideia', rotulo: 'Ideia', plural: 'Ideias' },
  { valor: 'presente', rotulo: 'Presente', plural: 'Presentes' },
]

const semAcentos = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Pesquisa em título, link, pré-visualização, etiquetas e "para quem" (sem acentos). */
export function filtrarGuardados(
  lista: Guardado[],
  {
    texto = '',
    tipo = 'todos',
    etiqueta = null,
  }: {
    texto?: string
    tipo?: FiltroTipo
    etiqueta?: string | null
  },
): Guardado[] {
  const termos = semAcentos(texto).split(/\s+/).filter(Boolean)
  return lista.filter((g) => {
    if (tipo !== 'todos' && g.tipo !== tipo) return false
    if (etiqueta && !g.etiquetas.includes(etiqueta)) return false
    if (!termos.length) return true
    const alvo = semAcentos(
      [
        g.titulo,
        g.url,
        g.para_quem,
        g.preview_json?.titulo,
        g.preview_json?.descricao,
        g.preview_json?.site,
        ...g.etiquetas,
      ]
        .filter(Boolean)
        .join(' '),
    )
    return termos.every((t) => alvo.includes(t))
  })
}

/** Etiquetas usadas, por ordem alfabética. */
export const todasEtiquetas = (lista: Guardado[]) =>
  [...new Set(lista.flatMap((g) => g.etiquetas))].sort((a, b) => a.localeCompare(b, 'pt'))
