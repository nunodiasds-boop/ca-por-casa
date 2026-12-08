// O nucleo.gen.js (usado pelas Edge Functions) tem de estar igual a src/core/servidor.ts.
// Se este teste falhar: pnpm nucleo:deno
import { describe, expect, it } from 'vitest'
import * as fonte from '../../../src/core/servidor'
// @ts-expect-error ficheiro gerado, sem tipos
import * as gerado from './nucleo.gen.js'

describe('nucleo.gen.js', () => {
  it('exporta o mesmo que src/core/servidor.ts', () => {
    expect(Object.keys(gerado).sort()).toEqual(Object.keys(fonte).sort())
  })

  it('dá os mesmos resultados (regenerar com pnpm nucleo:deno)', () => {
    const item = {
      tipo: 'conta',
      quem: 'alternar',
      proximo_quem: 'rita',
      essencial: false,
      periodicidade: 'mensal',
      rrule: 'FREQ=MONTHLY;BYMONTHDAY=31',
      modo: 'fixa',
      janela_dias: 3,
      data_inicio: null,
      proxima_data: '2028-01-31',
      adiado_para: null,
      debito_direto: true,
    } as const
    const agora = new Date('2028-01-31T06:30:00Z')
    const casos = (m: typeof fonte) => [
      m.tratar(item, { quem: null, agora, origem: 'debito_direto' }),
      m.debitoDiretoPendente(item, agora),
      m.momentos(new Date('2027-03-28T20:01:00Z')),
      m.lerPartilha({ text: 'olha https://x.pt/a.' }),
      m.slugDe('Porta da entrada'),
    ]
    expect(casos(gerado as typeof fonte)).toEqual(casos(fonte))
  })
})
