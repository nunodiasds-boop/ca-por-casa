import { describe, expect, it } from 'vitest'
import { dataLocal } from '@/core/recorrencia'
import { itemDemo } from '@/features/demo/dados'
import type { Atividade, Marco } from '@/core/dados/tipos'
import {
  avisosBebe,
  cronometro,
  duracao,
  faixaAtual,
  faixasVisiveis,
  textoIdade,
  ultimas24h,
} from './vista'

const d = dataLocal
const nasc = d('2027-01-20')

describe('faixas do bebé', () => {
  it('antes de nascer mostra só 0–3 meses', () => {
    expect(faixasVisiveis(nasc, d('2026-12-07'))).toEqual(['0-3'])
  })
  it('a faixa seguinte aparece no dia em que faz 3 meses', () => {
    expect(faixaAtual(nasc, d('2027-04-19'))).toBe('0-3')
    expect(faixaAtual(nasc, d('2027-04-20'))).toBe('3-6')
    expect(faixasVisiveis(nasc, d('2027-04-20'))).toEqual(['0-3', '3-6'])
  })
  it('nascido a 31: o mês conta no último dia quando o mês é mais curto? Não, só no dia 31 ou seguinte', () => {
    expect(faixaAtual(d('2027-01-31'), d('2027-04-30'))).toBe('0-3')
    expect(faixaAtual(d('2027-01-31'), d('2027-05-01'))).toBe('3-6')
  })
  it('depois dos 12 meses fica na última faixa', () => {
    expect(faixaAtual(nasc, d('2028-06-01'))).toBe('9-12')
    expect(faixasVisiveis(nasc, d('2028-06-01'))).toHaveLength(4)
  })
  it('sem data, só a primeira', () => {
    expect(faixasVisiveis(null, d('2027-06-01'))).toEqual(['0-3'])
  })
})

describe('idade', () => {
  it('textos', () => {
    expect(textoIdade(nasc, d('2026-12-07'))).toBe('Nasce a 20 jan (previsto)')
    expect(textoIdade(nasc, nasc)).toBe('Nasceu hoje')
    expect(textoIdade(nasc, d('2027-01-30'))).toBe('10 dias')
    expect(textoIdade(nasc, d('2027-02-10'))).toBe('3 semanas')
    expect(textoIdade(nasc, d('2027-02-20'))).toBe('1 mês')
    expect(textoIdade(nasc, d('2027-06-25'))).toBe('5 meses')
  })
})

describe('faixa do bebé na página Hoje', () => {
  const atividades: Atividade[] = [
    { id: 'a', faixa: '0-3', texto: 'Ler em voz alta', experimentada_em: null, ordem: 1 },
    { id: 'b', faixa: '0-3', texto: 'Banho', experimentada_em: '2027-01-25', ordem: 2 },
    { id: 'c', faixa: '3-6', texto: 'Espelho', experimentada_em: null, ordem: 1 },
  ]
  const consulta = itemDemo('c1', 'Consulta dos 15 dias', {
    tipo: 'agendamento',
    quem: 'rita',
    proxima_data: '2027-02-04',
    hora: '10:30:00',
    etiquetas: ['bebe'],
  })
  const outra = itemDemo('c2', 'Dentista', {
    tipo: 'agendamento',
    quem: 'nuno',
    proxima_data: '2027-02-03',
    hora: '09:00:00',
  })
  const base = { nascimento: nasc, atividades, itens: [consulta, outra], filtro: 'todos' as const }

  it('antes de nascer só mostra a consulta próxima', () => {
    const marcos: Marco[] = []
    expect(avisosBebe({ ...base, marcos, hoje: d('2026-12-07') })).toEqual([])
    const antes = avisosBebe({
      ...base,
      marcos,
      hoje: d('2027-01-10'),
      itens: [{ ...consulta, proxima_data: '2027-01-12' }],
    })
    expect(antes.map((a) => a.tipo)).toEqual(['consulta'])
  })

  it('depois de nascer: atividades da fase, consulta a 7 dias e nascimento por registar', () => {
    const a = avisosBebe({ ...base, marcos: [], hoje: d('2027-02-01') })
    expect(a).toEqual([
      { tipo: 'atividades', faixa: '0-3', texto: '1 atividade para experimentar · 0–3 meses' },
      { tipo: 'consulta', itemId: 'c1', titulo: 'Consulta dos 15 dias', texto: 'quinta · 10:30' },
      { tipo: 'marco', texto: 'Registar o nascimento' },
    ])
  })

  it('a consulta segue o filtro de pessoas e o marco desaparece depois de registado', () => {
    const marcos: Marco[] = [
      { id: 'm', titulo: 'Nasceu', data: '2027-01-20', nota: null, foto_path: null },
    ]
    const a = avisosBebe({ ...base, marcos, filtro: 'nuno', hoje: d('2027-02-01') })
    expect(a.map((x) => x.tipo)).toEqual(['atividades'])
  })

  it('sem nada para fazer, não aparece', () => {
    const marcos: Marco[] = [
      { id: 'm', titulo: 'Nasceu', data: '2027-01-20', nota: null, foto_path: null },
    ]
    const feitas = atividades.map((x) => ({ ...x, experimentada_em: '2027-01-30' }))
    expect(avisosBebe({ ...base, atividades: feitas, marcos, hoje: d('2027-03-01') })).toEqual([])
  })
})

describe('modo noite', () => {
  const agora = new Date('2027-02-01T03:00:00Z')
  it('últimas 24 h e o que está a decorrer, mais recente primeiro', () => {
    const l = ultimas24h(
      [
        {
          id: '1',
          tipo: 'fralda',
          inicio: '2027-01-30T01:00:00Z',
          fim: '2027-01-30T01:00:00Z',
          nota: null,
        },
        {
          id: '2',
          tipo: 'mamada',
          inicio: '2027-02-01T01:00:00Z',
          fim: '2027-02-01T01:20:00Z',
          nota: null,
        },
        { id: '3', tipo: 'sono', inicio: '2027-01-31T02:00:00Z', fim: null, nota: null },
        {
          id: '4',
          tipo: 'fralda',
          inicio: '2027-02-01T02:30:00Z',
          fim: '2027-02-01T02:30:00Z',
          nota: null,
        },
      ],
      agora,
    )
    expect(l.map((x) => x.id)).toEqual(['4', '2', '3'])
  })
  it('cronómetro e duração', () => {
    expect(cronometro(42_000)).toBe('0:42')
    expect(cronometro(12 * 60_000 + 5_000)).toBe('12:05')
    expect(cronometro(3_729_000)).toBe('1:02:09')
    expect(duracao(20_000)).toBe('menos de 1 min')
    expect(duracao(25 * 60_000)).toBe('25 min')
    expect(duracao(65 * 60_000)).toBe('1 h 05 min')
  })
})
