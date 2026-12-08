import { describe, expect, it } from 'vitest'
import { dataLocal as dl } from '@/core/recorrencia'
import type { RegistoCasa } from '@/core/dados/tipos'
import { estadoGarantia, fimDaGarantia, garantiasEmAviso, textoFaltam } from './vista'

const r = (
  id: string,
  fim: string | null,
  tipo: RegistoCasa['tipo'] = 'garantia',
): RegistoCasa => ({
  id,
  tipo,
  titulo: id,
  dados_json: {},
  fim_garantia: fim,
  ficheiro_path: null,
})

describe('Casa: garantias', () => {
  it('fim = compra + meses − 1 dia (inclui fim de fevereiro)', () => {
    expect(fimDaGarantia(dl('2025-03-10'), 24)).toBe('2027-03-09')
    expect(fimDaGarantia(dl('2026-01-31'), 1)).toBe('2026-02-27')
  })
  it('aviso nos 30 dias antes de acabar, a atravessar o fim do ano', () => {
    const hoje = dl('2026-12-10')
    expect(estadoGarantia('2027-01-09', hoje)).toEqual({ estado: 'em_aviso', dias: 30 })
    expect(estadoGarantia('2027-01-10', hoje)).toEqual({ estado: 'valida', dias: 31 })
    expect(estadoGarantia('2026-12-09', hoje)).toEqual({ estado: 'acabou' })
  })
  it('lista de avisos: só garantias, a mais próxima primeiro', () => {
    const hoje = dl('2026-12-10')
    const l = [
      r('frigo', '2026-12-30'),
      r('loica', '2026-12-15'),
      r('velha', '2026-11-01'),
      r('longe', '2028-01-01'),
      r('contrato', '2026-12-12', 'contrato'),
    ]
    expect(garantiasEmAviso(l, hoje).map((x) => x.id)).toEqual(['loica', 'frigo'])
  })
  it('textos', () => {
    expect(textoFaltam(0)).toBe('acaba hoje')
    expect(textoFaltam(1)).toBe('acaba amanhã')
    expect(textoFaltam(12)).toBe('acaba daqui a 12 dias')
  })
})
