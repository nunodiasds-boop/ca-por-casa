import { describe, expect, it } from 'vitest'
import { intervaloDatas, linhasACopiar } from './mala'

describe('mala', () => {
  it('copia só o que falta, sem repetir (maiúsculas e acentos)', () => {
    expect(
      linhasACopiar(['Fraldas', 'Biberões', 'Leite', 'leite'], ['fraldas', 'BIBEROES']),
    ).toEqual(['Leite'])
  })
  it('intervalo de datas da viagem', () => {
    expect(intervaloDatas('2027-03-01', '2027-03-08')).toBe('1–8 mar')
    expect(intervaloDatas('2027-02-28', '2027-03-03')).toBe('28 fev – 3 mar')
    expect(intervaloDatas('2026-12-30', '2027-01-02')).toBe('30 dez 2026 – 2 jan 2027')
    expect(intervaloDatas('2027-05-01', '2027-05-01')).toBe('1 mai')
  })
})
