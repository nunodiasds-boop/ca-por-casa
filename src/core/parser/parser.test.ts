import { describe, expect, it } from 'vitest'
import { dataLocal as dl } from '../recorrencia/datas'
import { interpretar } from './parser'

// Segunda-feira, 7 de dezembro de 2026.
const hoje = dl('2026-12-07')
const ler = (texto: string, eu: 'nuno' | 'rita' = 'nuno') => interpretar(texto, { hoje, eu })

describe('exemplos obrigatórios (secção 6)', () => {
  it('"Pagar água dia 3 todos os meses, Rita"', () => {
    const r = ler('Pagar água dia 3 todos os meses, Rita')
    expect(r).toMatchObject({
      titulo: 'Pagar água',
      tipo: 'conta',
      periodicidade: 'mensal',
      modo: 'fixa',
      rrule: 'FREQ=MONTHLY;BYMONTHDAY=3',
      proxima_data: '2027-01-03',
      quem: 'rita',
      destino: 'Google · Rita',
      para_calendario: true,
    })
  })

  it('"Mudar filtro da água de 6 em 6 meses"', () => {
    const r = ler('Mudar filtro da água de 6 em 6 meses')
    expect(r).toMatchObject({
      titulo: 'Mudar filtro da água',
      tipo: 'tarefa',
      periodicidade: 'semestral',
      modo: 'depois_feita',
      rrule: 'FREQ=MONTHLY;INTERVAL=6',
      quem: 'qualquer',
      destino: '«Casa»',
      para_calendario: true,
    })
    // Sem data: conta-se a partir de hoje, como se tivesse sido feita agora.
    expect(r.proxima_data).toBe('2027-06-07')
  })

  it('"Dentista do Nuno quinta às 15h"', () => {
    const r = ler('Dentista do Nuno quinta às 15h')
    expect(r).toMatchObject({
      titulo: 'Dentista',
      tipo: 'agendamento',
      periodicidade: 'unica',
      rrule: null,
      proxima_data: '2026-12-10',
      hora: '15:00',
      quem: 'nuno',
      destino: 'Google · Nuno',
    })
  })
})

describe('tipo', () => {
  it.each([
    ['Pagar condomínio', 'conta'],
    ['Conta da luz dia 10', 'conta'],
    ['Fatura do gás', 'conta'],
    ['Consulta obstetrícia sexta', 'agendamento'],
    ['Jantar com os sogros sábado', 'agendamento'],
    ['Reunião da escola às 18:00', 'agendamento'],
    ['Ir ao banco às 9h30', 'agendamento'],
    ['Regar plantas', 'tarefa'],
  ])('%s → %s', (texto, tipo) => {
    expect(ler(texto).tipo).toBe(tipo)
  })

  it('"pagar" só conta no início', () => {
    expect(ler('Lembrar a Rita de pagar').tipo).toBe('tarefa')
  })
})

describe('periodicidade', () => {
  it.each([
    ['Trocar lençóis todas as semanas', 'semanal', 'FREQ=WEEKLY'],
    ['Trocar lençóis semanal', 'semanal', 'FREQ=WEEKLY'],
    ['Limpar frigorífico todos os meses', 'mensal', 'FREQ=MONTHLY'],
    ['Limpar frigorífico mensal', 'mensal', 'FREQ=MONTHLY'],
    ['Limpar exaustor de 3 em 3 meses', 'trimestral', 'FREQ=MONTHLY;INTERVAL=3'],
    ['Limpar exaustor trimestral', 'trimestral', 'FREQ=MONTHLY;INTERVAL=3'],
    ['Purgar radiadores semestral', 'semestral', 'FREQ=MONTHLY;INTERVAL=6'],
    ['Revisão do carro todos os anos', 'anual', 'FREQ=YEARLY'],
    ['Revisão do carro anual', 'anual', 'FREQ=YEARLY'],
  ])('%s → %s', (texto, periodicidade, rrule) => {
    const r = ler(texto)
    expect(r.periodicidade).toBe(periodicidade)
    expect(r.modo).toBe('depois_feita')
    expect(r.rrule).toBe(rrule)
  })

  it('dia da semana com periodicidade semanal fixa o dia', () => {
    const r = ler('Regar plantas todas as semanas segunda, Rita')
    expect(r).toMatchObject({
      titulo: 'Regar plantas',
      periodicidade: 'semanal',
      modo: 'fixa',
      rrule: 'FREQ=WEEKLY;BYDAY=MO',
      proxima_data: '2026-12-14',
      quem: 'rita',
    })
  })

  it('"todas as quintas" é semanal à quinta', () => {
    const r = ler('Levar o vidro todas as quintas')
    expect(r).toMatchObject({
      titulo: 'Levar o vidro',
      periodicidade: 'semanal',
      modo: 'fixa',
      rrule: 'FREQ=WEEKLY;BYDAY=TH',
      proxima_data: '2026-12-10',
    })
  })

  it('anual com dia do mês fixa o mês da próxima ocorrência', () => {
    const r = ler('Pagar IUC dia 15 anual')
    expect(r).toMatchObject({
      periodicidade: 'anual',
      rrule: 'FREQ=YEARLY;BYMONTH=12;BYMONTHDAY=15',
      proxima_data: '2026-12-15',
    })
  })

  it('conta recorrente sem dia segue o calendário (data fixa)', () => {
    const r = ler('Pagar ginásio todos os meses')
    expect(r).toMatchObject({ modo: 'fixa', proxima_data: '2027-01-07' })
    expect(r.rrule).toBe('FREQ=MONTHLY;BYMONTHDAY=7')
  })
})

describe('datas e horas', () => {
  it('"dia 3" ainda este mês quando não passou', () => {
    expect(ler('Pagar renda dia 8').proxima_data).toBe('2026-12-08')
  })

  it('"dia 31" num mês curto fica no último dia', () => {
    expect(
      interpretar('Pagar seguro dia 31', { hoje: dl('2027-02-10'), eu: 'nuno' }).proxima_data,
    ).toBe('2027-02-28')
  })

  it.each([
    ['hoje', '2026-12-07'],
    ['amanhã', '2026-12-08'],
    ['amanha', '2026-12-08'],
    ['próxima semana', '2026-12-14'],
    ['segunda', '2026-12-14'],
    ['terça', '2026-12-08'],
    ['sexta-feira', '2026-12-11'],
    ['sábado', '2026-12-12'],
    ['domingo', '2026-12-13'],
  ])('"Limpar a varanda %s" → %s', (quando, data) => {
    const r = ler(`Limpar a varanda ${quando}`)
    expect(r.proxima_data).toBe(data)
    expect(r.titulo).toBe('Limpar a varanda')
  })

  it.each([
    ['às 15h', '15:00'],
    ['às 9h30', '09:30'],
    ['às 18:00', '18:00'],
    ['15h', '15:00'],
  ])('hora "%s" → %s', (texto, hora) => {
    expect(ler(`Reunião amanhã ${texto}`).hora).toBe(hora)
  })

  it('agendamento sem data é hoje', () => {
    expect(ler('Ir ao banco às 9h30').proxima_data).toBe('2026-12-07')
  })
})

describe('pessoa', () => {
  it.each([
    ['Regar plantas, Rita', 'rita'],
    ['Regar plantas da Rita', 'rita'],
    ['Ela rega as plantas', 'rita'],
    ['Regar plantas, Nuno', 'nuno'],
    ['Regar plantas do Nuno', 'nuno'],
    ['Regar plantas', 'qualquer'],
  ])('%s → %s', (texto, quem) => {
    expect(ler(texto).quem).toBe(quem)
  })

  it('"eu" é quem está a escrever', () => {
    expect(ler('Regar plantas, eu').quem).toBe('nuno')
    expect(ler('Regar plantas, eu', 'rita').quem).toBe('rita')
  })

  it('agendamento sem pessoa é dos dois e vai para o «Casa»', () => {
    const r = ler('Jantar com os sogros sábado às 20h')
    expect(r).toMatchObject({ quem: 'ambos', destino: '«Casa»', titulo: 'Jantar com os sogros' })
  })
})

describe('título', () => {
  it('é o texto até à primeira vírgula, sem o reconhecido, com maiúscula', () => {
    expect(ler('mudar o óleo do carro anual, nuno').titulo).toBe('Mudar o óleo do carro')
  })

  it('não deixa preposições soltas no fim', () => {
    expect(ler('Jantar na sexta às 20h').titulo).toBe('Jantar')
  })

  it('texto vazio dá título vazio', () => {
    expect(ler('   ').titulo).toBe('')
  })
})

describe('o que reconheceu', () => {
  it('diz se reconheceu data ou periodicidade (para o recurso opcional à IA)', () => {
    expect(ler('Arrumar a garagem')).toMatchObject({ temData: false, temPeriodicidade: false })
    expect(ler('Arrumar a garagem sábado')).toMatchObject({ temData: true })
    expect(ler('Arrumar a garagem anual')).toMatchObject({ temPeriodicidade: true })
  })

  it('tarefas do dia a dia (semanais) não vão para o calendário', () => {
    expect(ler('Trocar lençóis todas as semanas').para_calendario).toBe(false)
  })
})
