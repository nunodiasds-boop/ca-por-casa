import type { ChavePessoa, ConclusaoMotor, ItemMotor } from '@/core/recorrencia'

/** Dados fictícios para a demonstração. Nada disto vai para a base de dados. */
export interface ItemDemo extends ItemMotor {
  id: string
  titulo: string
  hora: string | null
  mb_entidade: string | null
  mb_referencia: string | null
}

export interface ConclusaoDemo extends ConclusaoMotor {
  id: string
  item_id: string
}

const base: Omit<ItemDemo, 'id' | 'titulo'> = {
  tipo: 'tarefa',
  quem: 'qualquer',
  proximo_quem: null,
  essencial: false,
  periodicidade: 'mensal',
  rrule: 'FREQ=MONTHLY',
  modo: 'fixa',
  janela_dias: 3,
  data_inicio: null,
  proxima_data: null,
  adiado_para: null,
  debito_direto: false,
  hora: null,
  mb_entidade: null,
  mb_referencia: null,
}

const i = (id: string, titulo: string, campos: Partial<ItemDemo>): ItemDemo => ({
  ...base,
  id,
  titulo,
  ...campos,
})

export const ITENS_DEMO: ItemDemo[] = [
  // Contas
  i('renda', 'Renda da casa', {
    tipo: 'conta',
    quem: 'nuno',
    essencial: true,
    rrule: 'FREQ=MONTHLY;BYMONTHDAY=8',
    proxima_data: '2026-12-08',
    mb_entidade: '21312',
    mb_referencia: '123456789',
  }),
  i('agua', 'Água (EPAL)', {
    tipo: 'conta',
    quem: 'rita',
    essencial: true,
    debito_direto: true,
    rrule: 'FREQ=MONTHLY;BYMONTHDAY=7',
    proxima_data: '2026-12-07',
  }),
  i('luz', 'Eletricidade', {
    tipo: 'conta',
    quem: 'nuno',
    essencial: true,
    debito_direto: true,
    rrule: 'FREQ=MONTHLY;BYMONTHDAY=10',
    proxima_data: '2026-12-10',
  }),
  i('internet', 'Internet e telemóveis', {
    tipo: 'conta',
    quem: 'rita',
    rrule: 'FREQ=MONTHLY;BYMONTHDAY=20',
    proxima_data: '2026-12-20',
    mb_entidade: '11249',
    mb_referencia: '987654321',
  }),
  i('condominio', 'Condomínio', {
    tipo: 'conta',
    quem: 'nuno',
    periodicidade: 'trimestral',
    rrule: 'FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=1',
    data_inicio: '2026-12-01',
    proxima_data: '2026-12-01',
    janela_dias: 7,
  }),
  i('seguro', 'Seguro do carro', {
    tipo: 'conta',
    quem: 'nuno',
    essencial: true,
    periodicidade: 'anual',
    rrule: 'FREQ=YEARLY;BYMONTH=1;BYMONTHDAY=15',
    proxima_data: '2027-01-15',
    janela_dias: 14,
  }),
  // Tarefas
  i('plantas', 'Regar as plantas', {
    periodicidade: 'semanal',
    rrule: 'FREQ=WEEKLY;BYDAY=MO',
    proxima_data: '2026-12-07',
    janela_dias: 1,
  }),
  i('reciclagem', 'Levar a reciclagem', {
    quem: 'alternar',
    proximo_quem: 'rita',
    periodicidade: 'semanal',
    rrule: 'FREQ=WEEKLY;BYDAY=TH',
    proxima_data: '2026-12-03',
    janela_dias: 1,
  }),
  i('lencois', 'Mudar os lençóis', {
    quem: 'rita',
    periodicidade: 'semanal',
    rrule: 'FREQ=WEEKLY',
    modo: 'depois_feita',
    proxima_data: '2026-12-05',
    janela_dias: 1,
  }),
  i('carro', 'Aspirar o carro', {
    quem: 'nuno',
    rrule: 'FREQ=MONTHLY',
    modo: 'depois_feita',
    proxima_data: '2026-12-04',
  }),
  i('exaustor', 'Limpar o filtro do exaustor', {
    quem: 'nuno',
    periodicidade: 'trimestral',
    rrule: 'FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY=15',
    proxima_data: '2026-12-15',
    janela_dias: 7,
  }),
  i('frigorifico', 'Limpar o frigorífico', {
    quem: 'alternar',
    proximo_quem: 'nuno',
    rrule: 'FREQ=MONTHLY;BYMONTHDAY=31',
    proxima_data: '2026-12-31',
  }),
  i('caldeira', 'Revisão da caldeira', {
    quem: 'ambos',
    essencial: true,
    periodicidade: 'semestral',
    rrule: 'FREQ=YEARLY;BYMONTH=4,10;BYMONTHDAY=1',
    proxima_data: '2027-04-01',
    janela_dias: 14,
  }),
  i('presente', 'Comprar o presente da avó', {
    quem: 'nuno',
    periodicidade: 'unica',
    rrule: null,
    proxima_data: '2026-12-18',
    janela_dias: 7,
  }),
  // Agendamento
  i('pediatra', 'Consulta do pediatra', {
    tipo: 'agendamento',
    quem: 'ambos',
    periodicidade: 'unica',
    rrule: null,
    proxima_data: '2027-02-12',
    hora: '10:30',
    janela_dias: 0,
  }),
]

const c = (
  id: string,
  item_id: string,
  feita_em: string,
  feita_por: ChavePessoa | null,
): ConclusaoDemo => ({
  id,
  item_id,
  feita_em,
  feita_por,
  origem: feita_por ? 'app' : 'debito_direto',
  desfeita: false,
  anterior_proxima_data: null,
  anterior_adiado_para: null,
  anterior_proximo_quem: null,
})

export const CONCLUSOES_DEMO: ConclusaoDemo[] = [
  c('h1', 'renda', '2026-11-07T20:15:00Z', 'nuno'),
  c('h2', 'agua', '2026-11-07T06:00:00Z', null),
  c('h3', 'luz', '2026-11-10T06:00:00Z', null),
  c('h4', 'internet', '2026-11-19T12:40:00Z', 'rita'),
  c('h5', 'plantas', '2026-11-30T09:00:00Z', 'rita'),
  c('h6', 'reciclagem', '2026-11-26T21:30:00Z', 'nuno'),
  c('h7', 'lencois', '2026-11-28T10:00:00Z', 'rita'),
  c('h8', 'carro', '2026-11-04T16:00:00Z', 'nuno'),
  c('h9', 'exaustor', '2026-09-15T18:30:00Z', 'nuno'),
  c('h10', 'frigorifico', '2026-11-30T19:00:00Z', 'rita'),
  c('h11', 'caldeira', '2026-10-02T11:00:00Z', 'nuno'),
]
