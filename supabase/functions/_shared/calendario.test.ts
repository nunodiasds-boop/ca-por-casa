import { describe, expect, it } from 'vitest'
import {
  INTERRUPTORES_POR_DEFEITO,
  agendamentoDe,
  categoriaDe,
  destinoDe,
  dataEspecialVai,
  eventoDe,
  eventoDeDataEspecial,
  eventoDeViagem,
  idDoEvento,
  planoSync,
  somarMinutos,
  vaiParaCalendario,
  viagemVai,
  type ItemCal,
} from './calendario'

const base: ItemCal = {
  id: '0b6f3a2e-1c4d-4e5f-8a9b-0c1d2e3f4a5b',
  tipo: 'agendamento',
  titulo: 'Dentista',
  notas: null,
  local: null,
  quem: 'nuno',
  periodicidade: 'unica',
  modo: 'fixa',
  proxima_data: '2026-12-10',
  adiado_para: null,
  hora: '15:00:00',
  duracao_min: null,
  para_calendario: true,
  arquivado: false,
  mb_entidade: null,
  mb_referencia: null,
  debito_direto: false,
  google_event_id: null,
  calendar_id: null,
}
const item = (c: Partial<ItemCal>): ItemCal => ({ ...base, ...c })

describe('regra de destino', () => {
  it('Nuno e Rita vão para o pessoal; o resto para o «Casa»', () => {
    expect(destinoDe('nuno')).toBe('nuno')
    expect(destinoDe('rita')).toBe('rita')
    expect(destinoDe('ambos')).toBe('casa')
    expect(destinoDe('qualquer')).toBe('casa')
    expect(destinoDe('alternar')).toBe('casa')
  })
})

describe('categorias e interruptores', () => {
  it('classifica', () => {
    expect(categoriaDe(item({}))).toBe('agendamentos')
    expect(categoriaDe(item({ tipo: 'conta', periodicidade: 'mensal' }))).toBe('contas')
    expect(categoriaDe(item({ tipo: 'tarefa', periodicidade: 'semestral' }))).toBe(
      'tarefas_com_dia',
    )
    expect(categoriaDe(item({ tipo: 'tarefa', periodicidade: 'semanal' }))).toBe(
      'tarefas_dia_a_dia',
    )
    expect(
      categoriaDe(item({ tipo: 'tarefa', periodicidade: 'semestral', modo: 'depois_feita' })),
    ).toBe('tarefas_dia_a_dia')
  })

  it('o interruptor da categoria manda', () => {
    const conta = item({ tipo: 'conta', periodicidade: 'mensal', hora: null })
    expect(vaiParaCalendario(conta, INTERRUPTORES_POR_DEFEITO)).toBe(true)
    expect(vaiParaCalendario(conta, { ...INTERRUPTORES_POR_DEFEITO, contas: false })).toBe(false)
  })

  it('com o interruptor ligado, segue o "vai para o calendário" do item', () => {
    expect(vaiParaCalendario(item({ para_calendario: false }), INTERRUPTORES_POR_DEFEITO)).toBe(
      false,
    )
  })

  it('tarefas do dia a dia: só com o interruptor (desligado por defeito)', () => {
    const t = item({ tipo: 'tarefa', periodicidade: 'semanal', para_calendario: false })
    expect(vaiParaCalendario(t, INTERRUPTORES_POR_DEFEITO)).toBe(false)
    expect(vaiParaCalendario(t, { ...INTERRUPTORES_POR_DEFEITO, tarefas_dia_a_dia: true })).toBe(
      true,
    )
  })

  it('«Casa» desligado tira só o que vai para o «Casa»', () => {
    const sem = { ...INTERRUPTORES_POR_DEFEITO, casa: false }
    expect(vaiParaCalendario(item({ quem: 'ambos' }), sem)).toBe(false)
    expect(vaiParaCalendario(item({ quem: 'rita' }), sem)).toBe(true)
  })

  it('arquivado ou sem data não vai', () => {
    expect(vaiParaCalendario(item({ arquivado: true }), INTERRUPTORES_POR_DEFEITO)).toBe(false)
    expect(vaiParaCalendario(item({ proxima_data: null }), INTERRUPTORES_POR_DEFEITO)).toBe(false)
  })
})

describe('item → evento', () => {
  it('id estável em base32hex', () => {
    expect(idDoEvento(base.id)).toBe('cpc0b6f3a2e1c4d4e5f8a9b0c1d2e3f4a5b')
    expect(idDoEvento(base.id)).toMatch(/^[0-9a-v]{5,1024}$/)
  })

  it('agendamento com hora: 60 min por defeito, hora de Lisboa', () => {
    const ev = eventoDe(item({ local: 'Clínica' }))
    expect(ev.start).toEqual({ dateTime: '2026-12-10T15:00:00', timeZone: 'Europe/Lisbon' })
    expect(ev.end).toEqual({ dateTime: '2026-12-10T16:00:00', timeZone: 'Europe/Lisbon' })
    expect(ev.location).toBe('Clínica')
    expect(ev.extendedProperties?.private?.cpcItemId).toBe(base.id)
  })

  it('a duração pode passar a meia-noite', () => {
    const ev = eventoDe(item({ hora: '23:30', duracao_min: 90 }))
    expect(ev.end?.dateTime).toBe('2026-12-11T01:00:00')
  })

  it('conta sem hora: dia inteiro, com a referência MB e sem valor', () => {
    const ev = eventoDe(
      item({
        tipo: 'conta',
        titulo: 'Pagar água',
        hora: null,
        proxima_data: '2026-12-31',
        mb_entidade: '12345',
        mb_referencia: '123456789',
      }),
    )
    expect(ev.start).toEqual({ date: '2026-12-31' })
    expect(ev.end).toEqual({ date: '2027-01-01' })
    expect(ev.description).toContain('Entidade 12345')
    expect(ev.description).toContain('Referência 123 456 789')
    expect(ev.description).not.toMatch(/€/)
  })

  it('adiada: o evento vai para a data adiada', () => {
    expect(eventoDe(item({ hora: null, adiado_para: '2026-12-11' })).start).toEqual({
      date: '2026-12-11',
    })
  })

  it('mudança da hora (último domingo de março): hora local mantém-se', () => {
    const ev = eventoDe(item({ proxima_data: '2027-03-28', hora: '01:30' }))
    expect(ev.start?.dateTime).toBe('2027-03-28T01:30:00')
    expect(ev.start?.timeZone).toBe('Europe/Lisbon')
  })
})

describe('somarMinutos', () => {
  it('atravessa fim de ano', () => {
    expect(somarMinutos('2026-12-31', '23:00', 120)).toEqual({ data: '2027-01-01', hora: '01:00' })
  })
})

describe('evento do «Casa» → agendamento', () => {
  it('converte para a hora de Lisboa (inverno e verão)', () => {
    expect(
      agendamentoDe({
        id: 'a',
        summary: 'Jantar com os pais',
        start: { dateTime: '2026-12-12T20:00:00Z' },
        end: { dateTime: '2026-12-12T22:00:00Z' },
      }),
    ).toMatchObject({ proxima_data: '2026-12-12', hora: '20:00', duracao_min: 120 })
    expect(
      agendamentoDe({
        id: 'b',
        summary: 'Praia',
        start: { dateTime: '2027-07-01T09:00:00+01:00' },
        end: { dateTime: '2027-07-01T10:00:00+01:00' },
      }),
    ).toMatchObject({ proxima_data: '2027-07-01', hora: '09:00', duracao_min: 60 })
  })

  it('dia inteiro fica sem hora', () => {
    expect(
      agendamentoDe({ id: 'c', summary: 'Feriado', start: { date: '2026-12-25' } }),
    ).toMatchObject({ proxima_data: '2026-12-25', hora: null })
  })

  it('séries e cancelados não servem', () => {
    expect(agendamentoDe({ id: 'd', recurrence: ['RRULE:FREQ=WEEKLY'] })).toBeNull()
    expect(agendamentoDe({ id: 'e', status: 'cancelled' })).toBeNull()
  })
})

describe('planoSync', () => {
  const casa = 'casa@group.calendar.google.com'
  const hoje = '2026-12-07'

  it('evento novo criado no iPhone entra como agendamento de Ambos', () => {
    const plano = planoSync(
      [{ id: 'novo', summary: 'Consulta', start: { dateTime: '2026-12-09T10:00:00Z' } }],
      new Map(),
      casa,
      hoje,
    )
    expect(plano).toEqual([
      {
        acao: 'criar',
        google_event_id: 'novo',
        calendar_id: casa,
        titulo: 'Consulta',
        notas: null,
        local: null,
        proxima_data: '2026-12-09',
        hora: '10:00',
        duracao_min: null,
      },
    ])
  })

  it('ignora eventos antigos, séries e eventos da app sem item', () => {
    const plano = planoSync(
      [
        { id: 'velho', start: { date: '2026-11-01' } },
        { id: 'serie', start: { date: '2026-12-08' }, recurrence: ['RRULE:FREQ=DAILY'] },
        { id: 'ocorr', start: { date: '2026-12-08' }, recurringEventId: 'serie' },
        {
          id: 'app',
          start: { date: '2026-12-08' },
          extendedProperties: { private: { cpcItemId: 'x' } },
        },
        {
          id: 'viagem',
          start: { date: '2026-12-20' },
          extendedProperties: { private: { cpcViagemId: 'v' } },
        },
      ],
      new Map(),
      casa,
      hoje,
    )
    expect(plano).toEqual([])
  })

  it('agendamento editado no iPhone atualiza; apagado apaga; sem mudanças não faz nada', () => {
    const itens = new Map([
      [
        'e1',
        {
          id: 'i1',
          tipo: 'agendamento' as const,
          titulo: 'Jantar',
          notas: null,
          local: null,
          proxima_data: '2026-12-12',
          hora: '20:00:00',
          duracao_min: 60,
        },
      ],
      ['e2', { id: 'i2', tipo: 'agendamento' as const }],
      ['e3', { id: 'i3', tipo: 'conta' as const }],
    ])
    const plano = planoSync(
      [
        {
          id: 'e1',
          summary: 'Jantar',
          start: { dateTime: '2026-12-12T20:00:00Z' },
          end: { dateTime: '2026-12-12T21:00:00Z' },
        },
        { id: 'e2', status: 'cancelled' },
        { id: 'e3', status: 'cancelled' },
      ],
      itens,
      casa,
      hoje,
    )
    expect(plano).toEqual([{ acao: 'apagar', item_id: 'i2' }])

    const mudou = planoSync(
      [{ id: 'e1', summary: 'Jantar', start: { dateTime: '2026-12-13T20:00:00Z' } }],
      itens,
      casa,
      hoje,
    )
    expect(mudou).toMatchObject([{ acao: 'atualizar', item_id: 'i1', proxima_data: '2026-12-13' }])
  })
})

describe('Dia 6: viagens e datas especiais no «Casa»', () => {
  const v = {
    id: 'v1',
    destino: 'Açores',
    inicio: '2027-03-01',
    fim: '2027-03-08',
    notas: 'Voo às 7h',
    google_event_id: null,
    calendar_id: null,
  }
  it('viagem: dia inteiro do primeiro ao último dia (fim exclusivo)', () => {
    const ev = eventoDeViagem(v)
    expect(ev.summary).toBe('Férias · Açores')
    expect(ev.start).toEqual({ date: '2027-03-01' })
    expect(ev.end).toEqual({ date: '2027-03-09' })
    expect(ev.description).toBe('Voo às 7h\nCriado no Cá por Casa')
    expect(ev.extendedProperties?.private?.cpcViagemId).toBe('v1')
  })
  it('viagem só vai com os interruptores Férias e «Casa» ligados', () => {
    expect(viagemVai(v, INTERRUPTORES_POR_DEFEITO)).toBe(true)
    expect(viagemVai(v, { ...INTERRUPTORES_POR_DEFEITO, ferias: false })).toBe(false)
    expect(viagemVai(v, { ...INTERRUPTORES_POR_DEFEITO, casa: false })).toBe(false)
  })
  it('data especial: repete todos os anos; decisões e conversas não vão', () => {
    const n = {
      id: 'n1',
      tipo: 'data_especial' as const,
      texto: 'Aniversário de casamento',
      data: '2020-06-12',
      google_event_id: null,
      calendar_id: null,
    }
    const ev = eventoDeDataEspecial(n)
    expect(ev.recurrence).toEqual(['RRULE:FREQ=YEARLY'])
    expect(ev.start).toEqual({ date: '2020-06-12' })
    expect(ev.end).toEqual({ date: '2020-06-13' })
    expect(dataEspecialVai(n, INTERRUPTORES_POR_DEFEITO)).toBe(true)
    expect(dataEspecialVai({ ...n, tipo: 'decisao' }, INTERRUPTORES_POR_DEFEITO)).toBe(false)
    expect(dataEspecialVai({ ...n, data: null }, INTERRUPTORES_POR_DEFEITO)).toBe(false)
  })
})
