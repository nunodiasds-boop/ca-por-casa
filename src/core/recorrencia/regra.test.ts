import { describe, expect, it } from 'vitest'
import { dataLocal as dl, type DataLocal } from './datas'
import { avancarPeriodo, lerRegra, ocorrenciaDesde, proximaOcorrencia, type Regra } from './regra'

/** As próximas `n` ocorrências depois de `desde`. */
function serie(regra: Regra, desde: string, ancora: string, n: number): DataLocal[] {
  const r: DataLocal[] = []
  let atual = dl(desde)
  for (let i = 0; i < n; i++) {
    atual = proximaOcorrencia(regra, atual, dl(ancora))
    r.push(atual)
  }
  return r
}

describe('lerRegra', () => {
  it('lê as regras do seed', () => {
    expect(lerRegra('FREQ=MONTHLY;BYMONTHDAY=6')).toEqual({
      freq: 'MONTHLY',
      intervalo: 1,
      diaMes: 6,
    })
    expect(lerRegra('FREQ=WEEKLY;BYDAY=MO')).toEqual({
      freq: 'WEEKLY',
      intervalo: 1,
      diasSemana: [1],
    })
    expect(lerRegra('RRULE:FREQ=YEARLY;BYMONTH=10,4;BYMONTHDAY=1')).toEqual({
      freq: 'YEARLY',
      intervalo: 1,
      meses: [4, 10],
      diaMes: 1,
    })
  })

  it('passa ao rrule o que não sabe tratar', () => {
    expect(lerRegra('FREQ=MONTHLY;BYDAY=1SA').complexa).toBe('FREQ=MONTHLY;BYDAY=1SA')
    expect(lerRegra('FREQ=MONTHLY;BYMONTHDAY=1,15').complexa).toBeDefined()
  })
})

describe('mensal no dia 31 (dúvida 12)', () => {
  const regra = lerRegra('FREQ=MONTHLY;BYMONTHDAY=31')

  it('fevereiro, abril e volta ao 31', () => {
    expect(serie(regra, '2027-01-31', '2027-01-31', 4)).toEqual([
      '2027-02-28',
      '2027-03-31',
      '2027-04-30',
      '2027-05-31',
    ])
  })

  it('ano bissexto 2028', () => {
    expect(serie(regra, '2028-01-31', '2028-01-31', 2)).toEqual(['2028-02-29', '2028-03-31'])
  })

  it('sem BYMONTHDAY usa o dia da âncora, não o da última ocorrência', () => {
    expect(serie(lerRegra('FREQ=MONTHLY'), '2027-01-31', '2026-12-31', 3)).toEqual([
      '2027-02-28',
      '2027-03-31',
      '2027-04-30',
    ])
  })

  it('depois de feita a 31 de janeiro → 28 de fevereiro', () => {
    expect(avancarPeriodo(lerRegra('FREQ=MONTHLY'), dl('2027-01-31'))).toBe('2027-02-28')
    expect(avancarPeriodo(lerRegra('FREQ=MONTHLY'), dl('2028-01-31'))).toBe('2028-02-29')
  })
})

describe('semestral com meses fixos (abril e outubro)', () => {
  const regra = lerRegra('FREQ=YEARLY;BYMONTH=4,10;BYMONTHDAY=1')

  it('alterna abril e outubro e passa de ano', () => {
    expect(serie(regra, '2027-01-15', '2027-04-01', 4)).toEqual([
      '2027-04-01',
      '2027-10-01',
      '2028-04-01',
      '2028-10-01',
    ])
  })

  it('a meio do ano dá outubro', () => {
    expect(proximaOcorrencia(regra, dl('2027-04-01'), dl('2027-04-01'))).toBe('2027-10-01')
    expect(ocorrenciaDesde(regra, dl('2027-10-01'), dl('2027-04-01'))).toBe('2027-10-01')
  })

  it('semestral simples (de 6 em 6 meses a partir da âncora)', () => {
    expect(serie(lerRegra('FREQ=MONTHLY;INTERVAL=6'), '2027-03-15', '2027-03-15', 2)).toEqual([
      '2027-09-15',
      '2028-03-15',
    ])
  })
})

describe('outras frequências', () => {
  it('semanal à segunda atravessa a mudança da hora com 7 dias certos', () => {
    expect(serie(lerRegra('FREQ=WEEKLY;BYDAY=MO'), '2027-03-22', '2027-01-04', 2)).toEqual([
      '2027-03-29',
      '2027-04-05',
    ])
    expect(serie(lerRegra('FREQ=WEEKLY;BYDAY=MO'), '2027-10-25', '2027-01-04', 2)).toEqual([
      '2027-11-01',
      '2027-11-08',
    ])
  })

  it('de 2 em 2 semanas respeita a paridade da âncora', () => {
    const regra = lerRegra('FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,FR')
    expect(serie(regra, '2027-01-04', '2027-01-05', 4)).toEqual([
      '2027-01-05',
      '2027-01-08',
      '2027-01-19',
      '2027-01-22',
    ])
  })

  it('trimestral a partir da âncora', () => {
    expect(serie(lerRegra('FREQ=MONTHLY;INTERVAL=3'), '2027-01-10', '2026-11-10', 3)).toEqual([
      '2027-02-10',
      '2027-05-10',
      '2027-08-10',
    ])
  })

  it('anual a 29 de fevereiro cai a 28 nos anos comuns', () => {
    expect(serie(lerRegra('FREQ=YEARLY'), '2028-02-29', '2028-02-29', 2)).toEqual([
      '2029-02-28',
      '2030-02-28',
    ])
  })

  it('diário', () => {
    expect(serie(lerRegra('FREQ=DAILY'), '2027-01-20', '2027-01-20', 2)).toEqual([
      '2027-01-21',
      '2027-01-22',
    ])
    expect(
      proximaOcorrencia(lerRegra('FREQ=DAILY;INTERVAL=3'), dl('2027-01-21'), dl('2027-01-20')),
    ).toBe('2027-01-23')
  })

  it('regra complexa pelo rrule: primeiro sábado do mês', () => {
    expect(serie(lerRegra('FREQ=MONTHLY;BYDAY=1SA'), '2027-01-01', '2027-01-02', 3)).toEqual([
      '2027-01-02',
      '2027-02-06',
      '2027-03-06',
    ])
  })
})
