import { describe, expect, it } from 'vitest'
import { dataLocal as dl } from '@/core/recorrencia'
import { interpretar } from '@/core/parser/parser'
import { itemDemo } from '@/features/demo/dados'
import { deCampos, paraCampos, resumo, validar } from './formulario'

const hoje = dl('2026-12-07')
const nomes = { nuno: 'Nuno', rita: 'Rita' }

describe('formulário Nova tarefa', () => {
  it('resumo em frase (secção 7.1)', () => {
    const f = deCampos(
      {
        titulo: 'Pagar água',
        tipo: 'conta',
        periodicidade: 'mensal',
        janela_dias: 2,
        quem: 'rita',
      },
      hoje,
    )
    expect(resumo(f, nomes)).toBe(
      'Pagar água · mensal · aparece 2 dias antes · Rita · vai para Google · Rita',
    )
  })

  it('"Mais opções" leva o que a escrita livre percebeu, e grava o mesmo', () => {
    const r = interpretar('Pagar água dia 3 todos os meses, Rita', { hoje, eu: 'nuno' })
    const f = deCampos({ ...r, titulo: r.titulo, hora: r.hora }, hoje)
    expect(f).toMatchObject({
      tipo: 'conta',
      repete: 'mensal',
      modo: 'fixa',
      data: '2027-01-03',
      quem: 'rita',
    })
    expect(paraCampos(f, 'nuno')).toMatchObject({
      rrule: 'FREQ=MONTHLY;BYMONTHDAY=3',
      proxima_data: '2027-01-03',
      janela_dias: 3,
      para_calendario: true,
    })
  })

  it('agendamento: sem recorrência, com hora', () => {
    const f = deCampos(
      {
        titulo: 'Dentista',
        tipo: 'agendamento',
        quem: 'nuno',
        proxima_data: '2026-12-10',
        hora: '15:00',
      },
      hoje,
    )
    expect(paraCampos(f, 'nuno')).toMatchObject({
      periodicidade: 'unica',
      rrule: null,
      hora: '15:00',
      janela_dias: 0,
    })
    expect(resumo(f, nomes)).toBe('Dentista · 10 dez às 15h00 · Nuno · vai para Google · Nuno')
  })

  it('ao editar sem mexer na periodicidade, mantém a regra original (ex.: abril e outubro)', () => {
    const original = itemDemo('r', 'Purgar radiadores', {
      periodicidade: 'semestral',
      rrule: 'FREQ=YEARLY;BYMONTH=4,10;BYMONTHDAY=1',
      proxima_data: '2027-04-01',
      adiado_para: '2027-04-03',
      quem: 'nuno',
    })
    const f = deCampos(original, hoje)
    expect(paraCampos({ ...f, titulo: 'Purgar os radiadores' }, 'nuno', original)).toMatchObject({
      rrule: 'FREQ=YEARLY;BYMONTH=4,10;BYMONTHDAY=1',
      adiado_para: '2027-04-03',
    })
    expect(paraCampos({ ...f, data: '2027-05-01' }, 'nuno', original)).toMatchObject({
      rrule: 'FREQ=MONTHLY;INTERVAL=6;BYMONTHDAY=1',
      adiado_para: null,
    })
  })

  it('alternar começa por quem cria; campos de conta só nas contas', () => {
    const f = deCampos({ titulo: 'Limpar frigorífico', quem: 'alternar' }, hoje)
    const c = paraCampos({ ...f, valor: '30', mb_entidade: '12345' }, 'rita')
    expect(c).toMatchObject({ proximo_quem: 'rita', valor: null, mb_entidade: null })
  })

  it('valida o essencial', () => {
    const f = deCampos({}, hoje)
    expect(validar(f)).toBe('Escreve o quê.')
    expect(validar({ ...f, titulo: 'x', tipo: 'agendamento' })).toBe('Escolhe a hora.')
    expect(validar({ ...f, titulo: 'x', tipo: 'conta', mb_referencia: '123' })).toBe(
      'A referência MB tem 9 algarismos.',
    )
    expect(validar({ ...f, titulo: 'x', tipo: 'conta', valor: '32,50' })).toBeNull()
  })
})
