import { describe, expect, it } from 'vitest'
import { INTERRUPTORES_POR_DEFEITO } from '@/core/calendario/regras'
import { dataLocal } from '@/core/recorrencia'
import { itemDemo } from '@/features/demo/dados'
import { nomeDoDia, semanaDaAgenda, textoSemana } from './vista'

const segunda = dataLocal('2026-12-07')
const itens = [
  itemDemo('a', 'Dentista', {
    tipo: 'agendamento',
    quem: 'nuno',
    proxima_data: '2026-12-10',
    hora: '15:00:00',
    para_calendario: true,
  }),
  itemDemo('b', 'Consulta obstetrícia', {
    tipo: 'agendamento',
    quem: 'ambos',
    proxima_data: '2026-12-10',
    hora: '10:30:00',
    para_calendario: true,
  }),
  itemDemo('c', 'Pagar água', {
    tipo: 'conta',
    quem: 'rita',
    periodicidade: 'mensal',
    rrule: 'FREQ=MONTHLY',
    proxima_data: '2026-12-03',
    adiado_para: '2026-12-08',
    para_calendario: true,
  }),
  itemDemo('d', 'Trocar lençóis', {
    tipo: 'tarefa',
    periodicidade: 'semanal',
    rrule: 'FREQ=WEEKLY',
    modo: 'depois_feita',
    proxima_data: '2026-12-09',
  }),
  itemDemo('e', 'Purgar radiadores', {
    tipo: 'tarefa',
    quem: 'nuno',
    periodicidade: 'semestral',
    rrule: 'FREQ=MONTHLY;INTERVAL=6',
    proxima_data: '2026-12-13',
    para_calendario: false,
  }),
  itemDemo('f', 'Próxima semana', {
    tipo: 'agendamento',
    proxima_data: '2026-12-14',
    hora: '09:00:00',
  }),
]

describe('semanaDaAgenda', () => {
  it('de segunda a domingo, por hora, com o calendário de destino', () => {
    const dias = semanaDaAgenda(itens, segunda, 'todos', INTERRUPTORES_POR_DEFEITO)
    expect(dias.map((d) => d.data)).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ])
    expect(dias[1]!.linhas.map((l) => [l.item.titulo, l.destino])).toEqual([
      ['Pagar água', 'Google · Rita'],
    ])
    expect(dias[3]!.linhas.map((l) => [l.item.titulo, l.destino])).toEqual([
      ['Consulta obstetrícia', '«Casa»'],
      ['Dentista', 'Google · Nuno'],
    ])
    expect(dias[6]!.linhas.map((l) => [l.item.titulo, l.destino])).toEqual([
      ['Purgar radiadores', null],
    ])
  })

  it('não mostra tarefas do dia a dia nem o que é de outra semana', () => {
    const titulos = semanaDaAgenda(itens, segunda, 'todos', INTERRUPTORES_POR_DEFEITO).flatMap(
      (d) => d.linhas.map((l) => l.item.titulo),
    )
    expect(titulos).not.toContain('Trocar lençóis')
    expect(titulos).not.toContain('Próxima semana')
  })

  it('filtro Rita: o da Rita e o de ambos', () => {
    const titulos = semanaDaAgenda(itens, segunda, 'rita', INTERRUPTORES_POR_DEFEITO).flatMap((d) =>
      d.linhas.map((l) => l.item.titulo),
    )
    expect(titulos.sort()).toEqual(['Consulta obstetrícia', 'Pagar água'])
  })

  it('interruptor desligado: continua na Agenda, mas "Só na app"', () => {
    const dias = semanaDaAgenda(itens, segunda, 'todos', {
      ...INTERRUPTORES_POR_DEFEITO,
      contas: false,
    })
    expect(dias[1]!.linhas[0]!.destino).toBeNull()
  })
})

describe('textos', () => {
  it('semana e dia', () => {
    expect(textoSemana(segunda)).toBe('7–13 dez')
    expect(textoSemana(dataLocal('2026-12-28'))).toBe('28 dez – 3 jan')
    expect(nomeDoDia(segunda, 0)).toBe('Segunda, 7 dez')
  })
})
