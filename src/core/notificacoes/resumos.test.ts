import { describe, expect, it } from 'vitest'
import { dataLocal as dl, type DataLocal, type PausaMotor } from '../recorrencia'
import {
  contasNoDia,
  destinatarioOutroTratou,
  garantiasAAcabar,
  listaCurta,
  mensagemOutroTratou,
  momentos,
  resumoDia,
  resumoSemana,
  type ItemNotificacao,
} from './resumos'

const NOMES = { nuno: 'Nuno', rita: 'Rita' }

function item(titulo: string, c: Partial<ItemNotificacao>): ItemNotificacao {
  return {
    id: titulo,
    titulo,
    tipo: 'tarefa',
    quem: 'qualquer',
    proximo_quem: null,
    essencial: false,
    periodicidade: 'semanal',
    rrule: 'FREQ=WEEKLY',
    modo: 'fixa',
    janela_dias: 1,
    data_inicio: null,
    proxima_data: null,
    adiado_para: null,
    debito_direto: false,
    hora: null,
    aparece_hoje: true,
    arquivado: false,
    ...c,
  }
}

const HOJE = dl('2026-12-10') // quinta

const ITENS = [
  item('Regar plantas', { quem: 'rita', proxima_data: '2026-12-10' }),
  item('Levar o vidro', { quem: 'nuno', proxima_data: '2026-12-09' }),
  item('Trocar lençóis', { quem: 'qualquer', proxima_data: '2026-12-10' }),
  item('Limpar frigorífico', {
    quem: 'alternar',
    proximo_quem: 'rita',
    proxima_data: '2026-12-10',
  }),
  item('Escondida', { quem: 'nuno', proxima_data: '2026-12-20' }),
  item('Sem Hoje', { quem: 'nuno', proxima_data: '2026-12-10', aparece_hoje: false }),
  item('Pagar água', {
    tipo: 'conta',
    quem: 'nuno',
    periodicidade: 'mensal',
    rrule: 'FREQ=MONTHLY',
    proxima_data: '2026-12-10',
  }),
  item('Internet', {
    tipo: 'conta',
    quem: 'rita',
    periodicidade: 'mensal',
    rrule: 'FREQ=MONTHLY',
    proxima_data: '2026-12-10',
  }),
  item('Dentista', {
    tipo: 'agendamento',
    quem: 'nuno',
    periodicidade: 'unica',
    rrule: null,
    proxima_data: '2026-12-10',
    hora: '15:30:00',
  }),
  item('Jantar avós', {
    tipo: 'agendamento',
    quem: 'ambos',
    periodicidade: 'unica',
    rrule: null,
    proxima_data: '2026-12-15',
    hora: '20:00:00',
  }),
]

describe('momentos do cron (hora de Lisboa)', () => {
  it('inverno: 08:01 UTC = 08:01 Lisboa → resumo do dia', () => {
    const m = momentos(new Date('2026-12-10T08:01:00Z'))
    expect(m).toEqual({ hoje: '2026-12-10', resumoDia: true, resumoSemana: false })
  })
  it('verão: 07:01 UTC = 08:01 Lisboa → resumo do dia; 08:01 UTC já não', () => {
    expect(momentos(new Date('2027-07-05T07:01:00Z')).resumoDia).toBe(true)
    expect(momentos(new Date('2027-07-05T08:01:00Z')).resumoDia).toBe(false)
  })
  it('dia da mudança da hora (último domingo de março): 8h e 21h de Lisboa', () => {
    expect(momentos(new Date('2027-03-28T07:01:00Z')).resumoDia).toBe(true)
    expect(momentos(new Date('2027-03-28T20:01:00Z')).resumoSemana).toBe(true)
  })
  it('último domingo de outubro: volta à hora de inverno', () => {
    expect(momentos(new Date('2027-10-31T08:01:00Z')).resumoDia).toBe(true)
    expect(momentos(new Date('2027-10-31T21:01:00Z')).resumoSemana).toBe(true)
  })
  it('resumo da semana só ao domingo', () => {
    expect(momentos(new Date('2026-12-12T21:01:00Z')).resumoSemana).toBe(false) // sábado
    expect(momentos(new Date('2026-12-13T21:01:00Z')).resumoSemana).toBe(true)
  })
})

describe('listaCurta', () => {
  it('junta com "e" e corta com "e mais N"', () => {
    expect(listaCurta([])).toBe('')
    expect(listaCurta(['A'])).toBe('A')
    expect(listaCurta(['A', 'B'])).toBe('A e B')
    expect(listaCurta(['A', 'B', 'C'])).toBe('A, B e C')
    expect(listaCurta(['A', 'B', 'C', 'D', 'E'])).toBe('A, B, C e mais 2')
  })
})

describe('resumo do dia (8h)', () => {
  it('Nuno: o que é dele + de qualquer um, atrasadas primeiro, e os agendamentos de hoje', () => {
    const m = resumoDia(ITENS, [], HOJE, 'nuno', NOMES)!
    expect(m.titulo).toBe('Bom dia, Nuno')
    expect(m.corpo).toBe(
      'Para hoje: Levar o vidro, Pagar água e Trocar lençóis.\nAgendado: Dentista às 15h30.',
    )
  })
  it('Rita: a vez dela no Alternar entra', () => {
    const m = resumoDia(ITENS, [], HOJE, 'rita', NOMES)!
    expect(m.corpo).toContain('Limpar frigorífico')
    expect(m.corpo).toContain('Regar plantas')
    expect(m.corpo).not.toContain('Dentista')
  })
  it('em pausa não entra; sem nada não envia', () => {
    const pausa: PausaMotor[] = [{ inicio: '2026-12-01', fim: '2026-12-31', ativa: true }]
    const so = ITENS.filter((i) => i.tipo !== 'agendamento')
    expect(resumoDia(so, pausa, HOJE, 'nuno', NOMES)).toBeNull()
  })
  it('garantia a 30 dias do fim aparece (uma vez)', () => {
    const g = [{ titulo: 'Máquina da loiça', fim_garantia: '2027-01-09' }]
    expect(garantiasAAcabar(g, HOJE)).toHaveLength(1)
    expect(garantiasAAcabar(g, dl('2026-12-11'))).toHaveLength(0)
    const m = resumoDia([], [], HOJE, 'rita', NOMES, g)!
    expect(m.corpo).toBe('Nada para hoje.\nA garantia de Máquina da loiça acaba a 9 jan.')
  })
})

describe('contas no dia', () => {
  it('só as que vencem hoje, para a pessoa', () => {
    expect(contasNoDia(ITENS, [], HOJE, 'nuno')!.corpo).toBe('Pagar água.')
    expect(contasNoDia(ITENS, [], HOJE, 'rita')!.titulo).toBe('Conta para hoje')
    expect(contasNoDia(ITENS, [], dl('2026-12-11'), 'rita')).toBeNull()
  })
})

describe('resumo da semana (domingo 21h)', () => {
  it('agendamentos e tarefas de segunda a domingo', () => {
    const domingo: DataLocal = dl('2026-12-13')
    const m = resumoSemana(ITENS, [], domingo, 'nuno')!
    expect(m.titulo).toBe('A semana que vem')
    expect(m.corpo).toContain('Agendado: Jantar avós (ter 20h).')
    expect(m.corpo).toContain('Escondida (dom)')
    expect(m.corpo).not.toContain('Regar plantas')
  })
})

describe('quando o outro trata de algo que era meu', () => {
  it('era do Nuno e tratou a Rita → avisa o Nuno', () => {
    expect(
      destinatarioOutroTratou({ quem: 'nuno' }, { feita_por: 'rita', anterior_proximo_quem: null }),
    ).toBe('nuno')
  })
  it('o próprio a tratar, ou "qualquer um" → ninguém', () => {
    expect(
      destinatarioOutroTratou({ quem: 'nuno' }, { feita_por: 'nuno', anterior_proximo_quem: null }),
    ).toBeNull()
    expect(
      destinatarioOutroTratou(
        { quem: 'qualquer' },
        { feita_por: 'rita', anterior_proximo_quem: null },
      ),
    ).toBeNull()
  })
  it('alternar: avisa quem tinha a vez', () => {
    expect(
      destinatarioOutroTratou(
        { quem: 'alternar' },
        { feita_por: 'nuno', anterior_proximo_quem: 'rita' },
      ),
    ).toBe('rita')
  })
  it('texto', () => {
    const m = mensagemOutroTratou(
      { id: 'x', titulo: 'Regar plantas' },
      'nuno',
      new Date('2026-12-10T09:30:00Z'),
      NOMES,
    )
    expect(m.corpo).toBe('Tratado pelo Nuno às 9h30.')
  })
})
