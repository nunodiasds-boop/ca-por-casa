import { describe, expect, it } from 'vitest'
import type { Receita } from '@/core/dados/tipos'
import { filtrarReceitas, lerEtiquetas, lerIngredientes, normalizarLink } from './vista'

const r = (titulo: string, opinioes: Receita['opinioes']): Receita => ({
  id: titulo,
  titulo,
  link: null,
  fonte: null,
  notas: null,
  etiquetas: [],
  foto_path: null,
  criado_em: '2026-12-01T10:00:00Z',
  ingredientes: [],
  opinioes,
})

const lista = [
  r('Shakshuka', {}),
  r('Bacalhau à Brás', { nuno: 'repetir', rita: 'repetir' }),
  r('Caril de grão', { nuno: 'talvez', rita: 'repetir' }),
  r('Risotto', { rita: 'nao' }),
]

describe('filtros das receitas', () => {
  it('Todas, por ordem alfabética', () => {
    expect(filtrarReceitas(lista, 'todas').map((x) => x.titulo)).toEqual([
      'Bacalhau à Brás',
      'Caril de grão',
      'Risotto',
      'Shakshuka',
    ])
  })
  it('Para repetir só quando os dois dizem Repetir', () => {
    expect(filtrarReceitas(lista, 'repetir').map((x) => x.titulo)).toEqual(['Bacalhau à Brás'])
  })
  it('Por experimentar = nenhuma opinião', () => {
    expect(filtrarReceitas(lista, 'experimentar').map((x) => x.titulo)).toEqual(['Shakshuka'])
  })
})

describe('formulário da receita', () => {
  it('ingredientes: uma linha cada, sem marcadores', () => {
    expect(lerIngredientes('- Ovos\n\n• Tomate pelado \n* Cominhos')).toEqual([
      'Ovos',
      'Tomate pelado',
      'Cominhos',
    ])
  })
  it('etiquetas separadas por vírgulas, sem repetidos', () => {
    expect(lerEtiquetas('Vegetariano, rápido, #vegetariano')).toEqual(['vegetariano', 'rápido'])
  })
  it('link: acrescenta https e recusa outros esquemas', () => {
    expect(normalizarLink('www.instagram.com/p/x')).toBe('https://www.instagram.com/p/x')
    expect(normalizarLink('javascript:alert(1)')).toBeNull()
    expect(normalizarLink('')).toBeNull()
  })
})
