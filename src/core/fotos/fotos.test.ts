import { describe, expect, it } from 'vitest'
import { caminhoFoto, caminhoMiniatura, dimensoes, LADO_GRANDE, LADO_MINIATURA } from './fotos'

describe('fotografias leves', () => {
  it('reduz o lado maior a 1600 px e mantém a proporção', () => {
    expect(dimensoes(4032, 3024, LADO_GRANDE)).toEqual({ largura: 1600, altura: 1200 })
    expect(dimensoes(3024, 4032, LADO_GRANDE)).toEqual({ largura: 1200, altura: 1600 })
  })
  it('miniatura de 400 px', () => {
    expect(dimensoes(4032, 3024, LADO_MINIATURA)).toEqual({ largura: 400, altura: 300 })
  })
  it('nunca aumenta uma imagem pequena', () => {
    expect(dimensoes(800, 600, LADO_GRANDE)).toEqual({ largura: 800, altura: 600 })
  })
  it('caminho agregado/modulo/uuid.webp e miniatura ao lado', () => {
    const c = caminhoFoto('ag1', 'receitas', 'abc')
    expect(c).toBe('ag1/receitas/abc.webp')
    expect(caminhoMiniatura(c)).toBe('ag1/receitas/abc.min.webp')
  })
})
