import { describe, expect, it } from 'vitest'
import type { Guardado } from '@/core/dados/tipos'
import { filtrarGuardados, todasEtiquetas } from './vista'

const g = (id: string, c: Partial<Guardado>): Guardado => ({
  id,
  tipo: 'link',
  titulo: id,
  url: null,
  preview_json: null,
  etiquetas: [],
  para_quem: null,
  criado_em: '2026-12-01T10:00:00Z',
  ...c,
})

const LISTA = [
  g('Berço', { tipo: 'presente', etiquetas: ['bebé'], para_quem: 'Bebé' }),
  g('Trilho', {
    url: 'https://visitar.pt/trilho',
    etiquetas: ['férias'],
    preview_json: {
      titulo: 'Lagoa do Fogo',
      imagem: null,
      descricao: null,
      site: 'Visitar Açores',
    },
  }),
  g('Prateleira', { tipo: 'ideia', etiquetas: ['casa', 'bebé'] }),
]

describe('Guardados: pesquisa e filtros', () => {
  it('pesquisa sem acentos, também na pré-visualização', () => {
    expect(filtrarGuardados(LISTA, { texto: 'acores' }).map((x) => x.id)).toEqual(['Trilho'])
    expect(filtrarGuardados(LISTA, { texto: 'BERCO' }).map((x) => x.id)).toEqual(['Berço'])
  })
  it('por tipo e por etiqueta', () => {
    expect(filtrarGuardados(LISTA, { tipo: 'ideia' }).map((x) => x.id)).toEqual(['Prateleira'])
    expect(filtrarGuardados(LISTA, { etiqueta: 'bebé' }).map((x) => x.id)).toEqual([
      'Berço',
      'Prateleira',
    ])
  })
  it('etiquetas usadas', () => {
    expect(todasEtiquetas(LISTA)).toEqual(['bebé', 'casa', 'férias'])
  })
})
