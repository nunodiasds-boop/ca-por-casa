import { describe, expect, it } from 'vitest'
import { dataLocal as dl, hojeEmLisboa, instanteEmLisboa } from './datas'
import {
  adiar,
  dataEfetiva,
  debitoDiretoPendente,
  desfazer,
  estado,
  tratadoRecente,
  tratar,
  ultimaVez,
  visivelPara,
  type ConclusaoMotor,
  type ItemMotor,
  type PausaMotor,
} from './motor'
import { textoEmPausa, textoQuando, textoQuem, textoTratado, textoUltimaVez } from './textos'

const nomes = { nuno: 'Nuno', rita: 'Rita' }

function item(campos: Partial<ItemMotor> = {}): ItemMotor {
  return {
    tipo: 'tarefa',
    quem: 'qualquer',
    proximo_quem: null,
    essencial: false,
    periodicidade: 'mensal',
    rrule: 'FREQ=MONTHLY;BYMONTHDAY=6',
    modo: 'fixa',
    janela_dias: 3,
    data_inicio: null,
    proxima_data: '2027-01-06',
    adiado_para: null,
    debito_direto: false,
    ...campos,
  }
}

/** Instante em Lisboa, para não depender do fuso da máquina. */
const em = (data: string, hora = '10:00') => instanteEmLisboa(dl(data), hora)

/** Aplica o resultado de tratar ao item, como faz a base de dados. */
function aplicarTratar(i: ItemMotor, quem: 'nuno' | 'rita' | null, quando: Date) {
  const r = tratar(i, { quem, agora: quando })
  const conclusao: ConclusaoMotor = { ...r.conclusao, desfeita: false }
  return { item: { ...i, ...r.item }, conclusao }
}

describe('data fixa com atraso vs depois de feita com atraso', () => {
  it('data fixa: tratada 4 dias atrasada mantém o dia 6', () => {
    const r = tratar(item(), { quem: 'nuno', agora: em('2027-01-10') })
    expect(r.item.proxima_data).toBe('2027-02-06')
  })

  it('depois de feita: tratada 4 dias atrasada conta a partir do dia em que foi tratada', () => {
    const r = tratar(item({ modo: 'depois_feita', rrule: 'FREQ=MONTHLY' }), {
      quem: 'nuno',
      agora: em('2027-01-10'),
    })
    expect(r.item.proxima_data).toBe('2027-02-10')
  })

  it('tarefa de data fixa muito atrasada salta os ciclos perdidos (dúvida 13)', () => {
    const r = tratar(item({ proxima_data: '2026-10-06' }), {
      quem: 'rita',
      agora: em('2027-01-10'),
    })
    expect(r.item.proxima_data).toBe('2027-02-06')
  })

  it('tarefa de data fixa tratada no dia de uma ocorrência não volta a ficar "Hoje"', () => {
    const semanal = item({
      periodicidade: 'semanal',
      rrule: 'FREQ=WEEKLY;BYDAY=MO',
      proxima_data: '2027-01-04',
    })
    const r = tratar(semanal, { quem: 'rita', agora: em('2027-01-11') })
    expect(r.item.proxima_data).toBe('2027-01-18')
  })

  it('conta de data fixa em atraso segue o calendário: cada fatura conta (dúvida 13)', () => {
    const conta = item({ tipo: 'conta', proxima_data: '2026-11-06' })
    const r = tratar(conta, { quem: 'nuno', agora: em('2027-01-10') })
    expect(r.item.proxima_data).toBe('2026-12-06')
    expect(estado({ ...conta, ...r.item }, dl('2027-01-10')).estado).toBe('atrasada')
  })

  it('tratada antes do dia (em breve) passa para o ciclo seguinte', () => {
    const r = tratar(item(), { quem: 'nuno', agora: em('2027-01-04') })
    expect(r.item.proxima_data).toBe('2027-02-06')
    expect(estado({ ...item(), ...r.item }, dl('2027-01-04')).estado).toBe('escondida')
  })

  it('tarefa única fica concluída', () => {
    const unica = item({ periodicidade: 'unica', rrule: null })
    const r = tratar(unica, { quem: 'nuno', agora: em('2027-01-06') })
    expect(r.item.proxima_data).toBeNull()
    expect(estado({ ...unica, ...r.item }, dl('2027-01-06'))).toEqual({ estado: 'concluida' })
  })

  it('respeita a data de início ("a partir de janeiro")', () => {
    const r = tratar(item({ data_inicio: '2027-03-06', proxima_data: '2027-01-06' }), {
      quem: 'nuno',
      agora: em('2027-01-06'),
    })
    expect(r.item.proxima_data).toBe('2027-03-06')
  })
})

describe('mudança da hora: tarefas entre as 00h e as 02h', () => {
  it('tratada à 00:30 do dia da mudança conta como esse dia em Lisboa', () => {
    const quando = em('2027-03-28', '00:30')
    const r = tratar(item({ modo: 'depois_feita', rrule: 'FREQ=WEEKLY' }), {
      quem: 'nuno',
      agora: quando,
    })
    expect(r.item.proxima_data).toBe('2027-04-04')
  })

  it('tratada à 01:30 da hora repetida de outubro conta como esse dia', () => {
    const quando = em('2027-10-31', '01:30')
    const r = tratar(item({ modo: 'depois_feita', rrule: 'FREQ=DAILY' }), {
      quem: 'rita',
      agora: quando,
    })
    expect(r.item.proxima_data).toBe('2027-11-01')
  })

  it('tratada às 23:30 UTC de sábado de verão já é domingo em Lisboa', () => {
    const r = tratar(item({ modo: 'depois_feita', rrule: 'FREQ=WEEKLY' }), {
      quem: 'nuno',
      agora: new Date('2027-03-27T23:30:00Z'), // 23:30 em Lisboa (ainda inverno)
    })
    expect(r.item.proxima_data).toBe('2027-04-03')
    const r2 = tratar(item({ modo: 'depois_feita', rrule: 'FREQ=WEEKLY' }), {
      quem: 'nuno',
      agora: new Date('2027-10-30T23:30:00Z'), // 00:30 de domingo em Lisboa (verão)
    })
    expect(r2.item.proxima_data).toBe('2027-11-07')
  })

  it('o estado no dia da mudança é "Hoje" a qualquer hora', () => {
    const i = item({ proxima_data: '2027-03-28' })
    for (const h of ['00:10', '01:30', '02:10', '23:50']) {
      expect(estado(i, hojeEmLisboa(em('2027-03-28', h))).estado).toBe('hoje')
    }
  })
})

describe('alternar pessoa após tratar e após desfazer (dúvida 14)', () => {
  const alterna = item({ quem: 'alternar', proximo_quem: 'nuno' })

  it('passa à pessoa que não tratou', () => {
    expect(tratar(alterna, { quem: 'nuno', agora: em('2027-01-06') }).item.proximo_quem).toBe(
      'rita',
    )
    // Se for a Rita a tratar na vez do Nuno, a seguinte é do Nuno.
    expect(tratar(alterna, { quem: 'rita', agora: em('2027-01-06') }).item.proximo_quem).toBe(
      'nuno',
    )
  })

  it('tratar e desfazer repõe a data, o adiamento e a vez', () => {
    const antes = { ...alterna, adiado_para: '2027-01-07' }
    const { item: depois, conclusao } = aplicarTratar(antes, 'nuno', em('2027-01-07'))
    expect(depois).toMatchObject({
      proxima_data: '2027-02-06',
      adiado_para: null,
      proximo_quem: 'rita',
    })
    expect({ ...depois, ...desfazer(conclusao) }).toEqual(antes)
  })

  it('duas voltas seguidas', () => {
    const a = aplicarTratar(alterna, 'nuno', em('2027-01-06')).item
    const b = aplicarTratar(a, 'rita', em('2027-02-06')).item
    expect(b.proximo_quem).toBe('nuno')
    expect(b.proxima_data).toBe('2027-03-06')
  })

  it('quem não alterna não muda', () => {
    expect(
      tratar(item({ quem: 'rita' }), { quem: 'nuno', agora: em('2027-01-06') }).item.proximo_quem,
    ).toBeNull()
  })
})

describe('pausas (5.3)', () => {
  const bebe: PausaMotor = { inicio: '2027-01-20', fim: '2027-03-20', ativa: true }

  it('durante a pausa, as não essenciais ficam em pausa', () => {
    expect(estado(item({ proxima_data: '2027-02-06' }), dl('2027-02-10'), [bebe])).toEqual({
      estado: 'em_pausa',
      data: '2027-02-06',
      ate: '2027-03-20',
    })
    expect(textoEmPausa(dl('2027-03-20'))).toBe('Em pausa até 20 mar')
  })

  it('as essenciais continuam', () => {
    expect(
      estado(item({ essencial: true, proxima_data: '2027-02-06' }), dl('2027-02-10'), [bebe])
        .estado,
    ).toBe('atrasada')
  })

  it('ao acabar a pausa, as vencidas durante a pausa ficam "Hoje" (sem acumular ciclos)', () => {
    const i = item({ proxima_data: '2027-02-06' })
    expect(estado(i, dl('2027-03-21'), [bebe])).toMatchObject({
      estado: 'hoje',
      data: '2027-03-21',
    })
    expect(estado(i, dl('2027-03-23'), [bebe])).toMatchObject({ estado: 'atrasada', dias: -2 })
    // Tratar no fim da pausa salta os ciclos de fevereiro e março.
    expect(tratar(i, { quem: 'nuno', agora: em('2027-03-21') }).item.proxima_data).toBe(
      '2027-04-06',
    )
  })

  it('a que já estava atrasada antes da pausa também fica "Hoje" no fim', () => {
    expect(estado(item({ proxima_data: '2027-01-10' }), dl('2027-03-21'), [bebe]).estado).toBe(
      'hoje',
    )
  })

  it('as que vencem depois do fim da pausa não mexem', () => {
    expect(dataEfetiva(item({ proxima_data: '2027-04-06' }), [bebe], dl('2027-03-21'))).toBe(
      '2027-04-06',
    )
  })

  it('uma pausa desligada não conta', () => {
    expect(
      estado(item({ proxima_data: '2027-02-06' }), dl('2027-02-10'), [{ ...bebe, ativa: false }])
        .estado,
    ).toBe('atrasada')
  })

  it('agendamentos não entram em pausa', () => {
    const consulta = item({
      tipo: 'agendamento',
      periodicidade: 'unica',
      rrule: null,
      proxima_data: '2027-02-12',
    })
    expect(estado(consulta, dl('2027-02-12'), [bebe]).estado).toBe('hoje')
  })
})

describe('janela de aviso a atravessar fim de mês e fim de ano', () => {
  it('fim de mês', () => {
    const i = item({ proxima_data: '2027-02-01', janela_dias: 3 })
    expect(estado(i, dl('2027-01-28')).estado).toBe('escondida')
    expect(estado(i, dl('2027-01-29'))).toMatchObject({ estado: 'em_breve', dias: 3 })
    expect(estado(i, dl('2027-01-31'))).toMatchObject({ estado: 'em_breve', dias: 1 })
    expect(estado(i, dl('2027-02-01')).estado).toBe('hoje')
  })

  it('fim de ano', () => {
    const i = item({ proxima_data: '2028-01-05', janela_dias: 7 })
    expect(estado(i, dl('2027-12-28')).estado).toBe('escondida')
    expect(estado(i, dl('2027-12-29'))).toMatchObject({ estado: 'em_breve', dias: 7 })
    expect(estado(i, dl('2028-01-06'))).toMatchObject({ estado: 'atrasada', dias: -1 })
  })

  it('fevereiro de 2028 (bissexto) com 14 dias', () => {
    const i = item({ proxima_data: '2028-03-01', janela_dias: 14 })
    expect(estado(i, dl('2028-02-16')).estado).toBe('em_breve')
    expect(estado(i, dl('2028-02-15')).estado).toBe('escondida')
  })

  it('janela 0 = só no dia', () => {
    const i = item({ proxima_data: '2027-01-06', janela_dias: 0 })
    expect(estado(i, dl('2027-01-05')).estado).toBe('escondida')
  })
})

describe('adiar', () => {
  it('adiar uma tarefa de data fixa não mexe nos ciclos seguintes', () => {
    const i = item({ proxima_data: '2027-01-06' })
    const adiada = { ...i, ...adiar(i, 7, dl('2027-01-06')) }
    expect(adiada).toMatchObject({ proxima_data: '2027-01-06', adiado_para: '2027-01-13' })
    expect(estado(adiada, dl('2027-01-06')).estado).toBe('escondida')
    expect(estado(adiada, dl('2027-01-13')).estado).toBe('hoje')
    const r = tratar(adiada, { quem: 'nuno', agora: em('2027-01-13') })
    expect(r.item).toMatchObject({ proxima_data: '2027-02-06', adiado_para: null })
  })

  it('adiar uma conta de data fixa também não mexe no ciclo seguinte', () => {
    const conta = item({ tipo: 'conta', proxima_data: '2027-01-06' })
    const adiada = { ...conta, ...adiar(conta, 1, dl('2027-01-06')) }
    expect(tratar(adiada, { quem: 'rita', agora: em('2027-01-07') }).item.proxima_data).toBe(
      '2027-02-06',
    )
  })

  it('adiar 1 dia uma atrasada passa para amanhã', () => {
    expect(adiar(item({ proxima_data: '2027-01-06' }), 1, dl('2027-01-10'))).toEqual({
      adiado_para: '2027-01-11',
    })
  })

  it('adiar duas vezes soma', () => {
    const i = item({ proxima_data: '2027-01-06' })
    const a = { ...i, ...adiar(i, 1, dl('2027-01-06')) }
    expect(adiar(a, 7, dl('2027-01-06'))).toEqual({ adiado_para: '2027-01-14' })
  })
})

describe('débito direto (dúvida 16)', () => {
  const conta = item({
    tipo: 'conta',
    debito_direto: true,
    proxima_data: '2027-01-06',
    essencial: true,
  })

  it('passa a tratada no dia de vencimento a partir das 06:00', () => {
    expect(debitoDiretoPendente(conta, em('2027-01-05', '23:00'))).toBe(false)
    expect(debitoDiretoPendente(conta, em('2027-01-06', '05:59'))).toBe(false)
    expect(debitoDiretoPendente(conta, em('2027-01-06', '06:00'))).toBe(true)
    expect(debitoDiretoPendente(conta, em('2027-01-08', '01:00'))).toBe(true)
  })

  it('fica sem pessoa e com origem débito direto', () => {
    const r = tratar(conta, {
      quem: null,
      agora: em('2027-01-06', '06:00'),
      origem: 'debito_direto',
    })
    expect(r.conclusao).toMatchObject({ feita_por: null, origem: 'debito_direto' })
    expect(r.item.proxima_data).toBe('2027-02-06')
    expect(textoTratado(r.conclusao, nomes)).toBe('Tratado por débito direto às 6h')
  })

  it('revertida (o débito falhou) não volta a tratar sozinha', () => {
    const { item: depois, conclusao } = aplicarTratar(conta, null, em('2027-01-06', '06:00'))
    const revertida = { ...depois, ...desfazer(conclusao) }
    expect(revertida.proxima_data).toBe('2027-01-06')
    expect(
      debitoDiretoPendente(revertida, em('2027-01-06', '12:00'), [
        { ...conclusao, origem: 'debito_direto', desfeita: true },
      ]),
    ).toBe(false)
  })

  it('só contas com débito direto', () => {
    expect(debitoDiretoPendente({ ...conta, debito_direto: false }, em('2027-01-07'))).toBe(false)
  })
})

describe('última vez e "Tratado pelo Nuno às 9h"', () => {
  const c = (
    feita_em: string,
    feita_por: 'nuno' | 'rita' | null,
    desfeita = false,
  ): ConclusaoMotor => ({
    feita_em,
    feita_por,
    desfeita,
    origem: feita_por ? 'app' : 'debito_direto',
    anterior_proxima_data: null,
    anterior_adiado_para: null,
    anterior_proximo_quem: null,
  })
  const historico = [
    c('2027-01-06T09:00:00Z', 'nuno'),
    c('2027-02-06T21:30:00Z', 'rita'),
    c('2027-03-06T10:00:00Z', 'nuno', true),
  ]

  it('ignora as desfeitas', () => {
    expect(ultimaVez(historico)?.feita_por).toBe('rita')
    expect(textoUltimaVez(ultimaVez(historico), nomes)).toBe('Última vez: 6 fev · Rita')
    expect(textoUltimaVez(null, nomes)).toBe('Ainda não foi tratada')
  })

  it('mostra durante 24 h', () => {
    expect(tratadoRecente(historico, new Date('2027-02-07T21:29:00Z'))?.feita_por).toBe('rita')
    expect(tratadoRecente(historico, new Date('2027-02-07T21:31:00Z'))).toBeNull()
  })

  it('texto com a hora de Lisboa', () => {
    expect(textoTratado(c('2027-01-06T09:00:00Z', 'nuno'), nomes)).toBe('Tratado pelo Nuno às 9h')
    expect(textoTratado(c('2027-02-06T21:30:00Z', 'rita'), nomes)).toBe(
      'Tratado pela Rita às 21h30',
    )
    // Verão: 08:05 UTC = 9h05 em Lisboa.
    expect(textoTratado(c('2027-07-06T08:05:00Z', 'nuno'), nomes)).toBe('Tratado pelo Nuno às 9h05')
  })
})

describe('filtro Nuno / Rita / Todos (dúvida 17)', () => {
  it('cada um vê o seu e o de qualquer um ou ambos', () => {
    for (const quem of ['nuno', 'qualquer', 'ambos'] as const)
      expect(visivelPara({ quem, proximo_quem: null }, 'nuno')).toBe(true)
    expect(visivelPara({ quem: 'rita', proximo_quem: null }, 'nuno')).toBe(false)
    expect(visivelPara({ quem: 'rita', proximo_quem: null }, 'todos')).toBe(true)
  })

  it('alternar usa a vez atual', () => {
    expect(visivelPara({ quem: 'alternar', proximo_quem: 'rita' }, 'rita')).toBe(true)
    expect(visivelPara({ quem: 'alternar', proximo_quem: 'rita' }, 'nuno')).toBe(false)
    expect(textoQuem({ quem: 'alternar', proximo_quem: 'rita' }, nomes)).toBe('Alterna · Rita')
  })
})

describe('textoQuando', () => {
  const hoje = dl('2026-12-07') // segunda
  it.each([
    ['2026-12-04', 'há 3 dias'],
    ['2026-12-06', 'ontem'],
    ['2026-12-07', 'hoje'],
    ['2026-12-08', 'amanhã'],
    ['2026-12-11', 'sexta'],
    ['2026-12-13', 'domingo'],
    ['2026-12-14', '14 dez'],
    ['2027-01-06', '6 jan'],
  ])('%s → %s', (data, texto) => expect(textoQuando(dl(data), hoje)).toBe(texto))
})
