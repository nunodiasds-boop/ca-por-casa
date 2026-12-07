import { describe, expect, it } from 'vitest'
import { dataPorExtenso, ddmm, saudacao } from './datas'

describe('datas', () => {
  it('escreve a data por extenso em português de Portugal', () => {
    expect(dataPorExtenso(new Date('2026-12-07T10:00:00Z'))).toBe('Segunda, 7 de dezembro')
    expect(dataPorExtenso(new Date('2026-12-13T10:00:00Z'))).toBe('Domingo, 13 de dezembro')
  })

  it('usa a hora de Lisboa, mesmo no verão (UTC+1)', () => {
    // 23:30 UTC de 30/06 já é 1 de julho em Lisboa
    expect(dataPorExtenso(new Date('2027-06-30T23:30:00Z'))).toBe('Quinta, 1 de julho')
    expect(ddmm(new Date('2027-06-30T23:30:00Z'))).toBe('01/07')
  })

  it('cumprimenta segundo a hora', () => {
    expect(saudacao(new Date('2026-12-07T12:59:00Z'))).toBe('Bom dia')
    expect(saudacao(new Date('2026-12-07T13:00:00Z'))).toBe('Boa tarde')
    expect(saudacao(new Date('2026-12-07T19:59:00Z'))).toBe('Boa tarde')
    expect(saudacao(new Date('2026-12-07T20:00:00Z'))).toBe('Boa noite')
    // verão: 12:30 UTC = 13:30 em Lisboa
    expect(saudacao(new Date('2027-07-01T12:30:00Z'))).toBe('Boa tarde')
  })
})
