import { describe, expect, it } from 'vitest'
import { dataLocal as dl } from '@/core/recorrencia'
import { proximaDataEspecial, textoDataEspecial } from './vista'

describe('Nós: datas especiais', () => {
  it('próxima ocorrência: este ano ou o seguinte', () => {
    expect(proximaDataEspecial('2021-06-12', dl('2026-12-10'))).toBe('2027-06-12')
    expect(proximaDataEspecial('2021-12-24', dl('2026-12-10'))).toBe('2026-12-24')
    expect(proximaDataEspecial('2021-12-10', dl('2026-12-10'))).toBe('2026-12-10')
  })
  it('29 de fevereiro em anos comuns fica a 28', () => {
    expect(proximaDataEspecial('2024-02-29', dl('2026-12-10'))).toBe('2027-02-28')
    expect(proximaDataEspecial('2024-02-29', dl('2027-12-10'))).toBe('2028-02-29')
  })
  it('textos', () => {
    expect(textoDataEspecial(dl('2026-12-10'), dl('2026-12-10'))).toBe('Hoje · 10 dez')
    expect(textoDataEspecial(dl('2026-12-11'), dl('2026-12-10'))).toBe('Amanhã · 11 dez')
    expect(textoDataEspecial(dl('2027-01-09'), dl('2026-12-10'))).toBe('9 jan · daqui a 30 dias')
  })
})
