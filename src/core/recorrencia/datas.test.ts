import { describe, expect, it } from 'vitest'
import {
  dataLocal,
  diaDaSemana,
  diasEntre,
  hojeEmLisboa,
  horaEmLisboa,
  inicioDaSemana,
  instanteEmLisboa,
  somarDias,
  somarMeses,
} from './datas'

const dl = dataLocal

describe('datas de calendário', () => {
  it('rejeita datas impossíveis', () => {
    expect(() => dl('2027-02-29')).toThrow()
    expect(() => dl('2028-02-30')).toThrow()
    expect(dl('2028-02-29')).toBe('2028-02-29')
  })

  it('soma dias sem depender da mudança da hora', () => {
    expect(somarDias(dl('2027-03-27'), 1)).toBe('2027-03-28')
    expect(somarDias(dl('2027-03-28'), 1)).toBe('2027-03-29')
    expect(somarDias(dl('2027-10-30'), 2)).toBe('2027-11-01')
    expect(diasEntre(dl('2027-03-27'), dl('2027-03-29'))).toBe(2)
    expect(diasEntre(dl('2027-10-30'), dl('2027-11-01'))).toBe(2)
  })

  it('a semana começa à segunda', () => {
    expect(diaDaSemana(dl('2026-12-07'))).toBe(1)
    expect(diaDaSemana(dl('2026-12-13'))).toBe(7)
    expect(inicioDaSemana(dl('2026-12-13'))).toBe('2026-12-07')
  })

  it('somar meses mantém o dia de referência', () => {
    expect(somarMeses(dl('2027-01-31'), 1)).toBe('2027-02-28')
    expect(somarMeses(dl('2027-02-28'), 1, 31)).toBe('2027-03-31')
    expect(somarMeses(dl('2027-11-15'), 3)).toBe('2028-02-15')
  })

  it('hoje é o dia de Lisboa, não o de UTC', () => {
    // 23:30 UTC em agosto já é 00:30 do dia seguinte em Lisboa.
    expect(hojeEmLisboa(new Date('2027-08-10T23:30:00Z'))).toBe('2027-08-11')
    expect(hojeEmLisboa(new Date('2027-12-31T23:30:00Z'))).toBe('2027-12-31')
  })
})

describe('mudança da hora em Europe/Lisbon (dúvida 15)', () => {
  it('último domingo de março: 01:00–01:59 não existe → 02:00', () => {
    const i = instanteEmLisboa(dl('2027-03-28'), '01:30')
    expect(i.toISOString()).toBe('2027-03-28T01:00:00.000Z')
    expect(horaEmLisboa(i)).toBe('02:00')
  })

  it('último domingo de março: 00:30 e 02:30 existem', () => {
    expect(instanteEmLisboa(dl('2027-03-28'), '00:30').toISOString()).toBe(
      '2027-03-28T00:30:00.000Z',
    )
    expect(instanteEmLisboa(dl('2027-03-28'), '02:30').toISOString()).toBe(
      '2027-03-28T01:30:00.000Z',
    )
  })

  it('último domingo de outubro: 01:30 repete-se → a primeira (ainda hora de verão)', () => {
    expect(instanteEmLisboa(dl('2027-10-31'), '01:30').toISOString()).toBe(
      '2027-10-31T00:30:00.000Z',
    )
    expect(instanteEmLisboa(dl('2027-10-31'), '00:15').toISOString()).toBe(
      '2027-10-30T23:15:00.000Z',
    )
    expect(instanteEmLisboa(dl('2027-10-31'), '02:00').toISOString()).toBe(
      '2027-10-31T02:00:00.000Z',
    )
  })

  it('uma tarefa à 01:30 todos os dias mantém a hora local antes e depois da mudança', () => {
    for (const dia of ['2027-03-27', '2027-03-29', '2027-10-30', '2027-11-01']) {
      expect(horaEmLisboa(instanteEmLisboa(dl(dia), '01:30'))).toBe('01:30')
    }
  })
})
