import {
  construirRegra,
  instanteEmLisboa,
  lerRegra,
  ocorrenciaDesde,
  somarDias,
  somarMeses,
  type ChavePessoa,
  type DataLocal,
} from '@/core/recorrencia'
import { novaLinha } from '@/core/offline/compras'
import type {
  Atividade,
  CompraItem,
  Conclusao,
  Item,
  Marco,
  NfcTag,
  Receita,
  Registo,
  Subpasso,
  Vacina,
} from '@/core/dados/tipos'

/** Dados fictícios para a demonstração (secção 18 e alguns extra). Nada disto vai para a base de dados. */
export interface DadosDemo {
  itens: Item[]
  conclusoes: Conclusao[]
  subpassos: Subpasso[]
  nfc: NfcTag[]
  compras: CompraItem[]
  receitas: Receita[]
  /** Data prevista de nascimento (fictícia: daqui a 6 semanas). */
  nascimento: DataLocal
  atividades: Atividade[]
  marcos: Marco[]
  vacinas: Vacina[]
  registos: Registo[]
}

/** Item completo, com os valores por defeito da base de dados. */
export function itemDemo(id: string, titulo: string, campos: Partial<Item>): Item {
  return {
    id,
    titulo,
    tipo: 'tarefa',
    notas: null,
    icone: null,
    categoria: null,
    etiquetas: [],
    quem: 'qualquer',
    proximo_quem: null,
    essencial: false,
    periodicidade: 'unica',
    rrule: null,
    modo: 'fixa',
    janela_dias: 0,
    data_inicio: null,
    proxima_data: null,
    hora: null,
    duracao_min: null,
    adiado_para: null,
    aparece_hoje: true,
    local: null,
    valor: null,
    mb_entidade: null,
    mb_referencia: null,
    link_pagamento: null,
    debito_direto: false,
    foto_fatura_path: null,
    para_calendario: false,
    google_event_id: null,
    calendar_id: null,
    arquivado: false,
    agregado_id: 'demo',
    criado_em: '2026-11-01T10:00:00Z',
    atualizado_em: '2026-11-01T10:00:00Z',
    criado_por: null,
    ...campos,
  }
}

export function gerarDemo(hoje: DataLocal): DadosDemo {
  const em = (dias: number) => somarDias(hoje, dias)
  const fixa = (p: 'semanal' | 'mensal' | 'anual', data: DataLocal) => ({
    periodicidade: p,
    modo: 'fixa' as const,
    rrule: construirRegra(p, 'fixa', data),
    proxima_data: data,
  })
  const regraDesde = (rrule: string, desde: DataLocal) => ({
    rrule,
    proxima_data: ocorrenciaDesde(lerRegra(rrule), desde, desde),
  })

  const itens: Item[] = [
    itemDemo('condominio', 'Pagar condomínio', {
      tipo: 'conta',
      ...fixa('mensal', em(-1)),
      janela_dias: 3,
      quem: 'nuno',
      essencial: true,
      mb_entidade: '21212',
      mb_referencia: '123456789',
      para_calendario: true,
    }),
    itemDemo('lencois', 'Trocar lençóis', {
      periodicidade: 'semanal',
      rrule: 'FREQ=WEEKLY',
      modo: 'depois_feita',
      janela_dias: 1,
      proxima_data: hoje,
    }),
    itemDemo('plantas', 'Regar plantas', {
      ...fixa('semanal', hoje),
      janela_dias: 1,
      quem: 'rita',
    }),
    itemDemo('vidro', 'Levar o vidro ao ecoponto', {
      periodicidade: 'semanal',
      rrule: 'FREQ=WEEKLY',
      modo: 'depois_feita',
      janela_dias: 1,
      quem: 'nuno',
      proxima_data: em(2),
    }),
    itemDemo('eletricidade', 'Eletricidade', {
      tipo: 'conta',
      ...fixa('mensal', em(3)),
      janela_dias: 3,
      quem: 'rita',
      essencial: true,
      debito_direto: true,
      para_calendario: true,
    }),
    itemDemo('internet', 'Internet', {
      tipo: 'conta',
      ...fixa('mensal', em(5)),
      janela_dias: 3,
      quem: 'nuno',
      essencial: true,
      mb_entidade: '11249',
      mb_referencia: '987654321',
      para_calendario: true,
    }),
    itemDemo('frigorifico', 'Limpar frigorífico', {
      periodicidade: 'mensal',
      rrule: 'FREQ=MONTHLY',
      modo: 'depois_feita',
      janela_dias: 3,
      quem: 'alternar',
      proximo_quem: 'rita',
      proxima_data: hoje,
      notas: 'Aproveitar para ver os prazos dos frascos abertos.',
    }),
    itemDemo('exaustor', 'Limpar filtro do exaustor', {
      periodicidade: 'trimestral',
      rrule: 'FREQ=MONTHLY;INTERVAL=3',
      modo: 'depois_feita',
      janela_dias: 7,
      proxima_data: em(5),
    }),
    itemDemo('radiadores', 'Purgar radiadores', {
      periodicidade: 'semestral',
      ...regraDesde('FREQ=YEARLY;BYMONTH=4,10;BYMONTHDAY=1', hoje),
      janela_dias: 14,
      quem: 'nuno',
      para_calendario: true,
    }),
    itemDemo('fumo', 'Testar detetor de fumo', {
      periodicidade: 'semestral',
      ...regraDesde('FREQ=YEARLY;BYMONTH=6,12;BYMONTHDAY=1', em(-20)),
      janela_dias: 14,
      quem: 'rita',
      essencial: true,
      para_calendario: true,
    }),
    itemDemo('seguro', 'Renovar seguro do carro', {
      tipo: 'conta',
      periodicidade: 'anual',
      ...regraDesde('FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=1', hoje),
      janela_dias: 14,
      quem: 'nuno',
      essencial: true,
      para_calendario: true,
    }),
    itemDemo('biberoes', 'Esterilizar biberões', {
      periodicidade: 'personalizada',
      rrule: 'FREQ=DAILY',
      modo: 'depois_feita',
      essencial: true,
      data_inicio: '2027-01-20',
      proxima_data: '2027-01-20',
      etiquetas: ['bebe'],
    }),
    itemDemo('toalhas', 'Trocar toalhas', {
      periodicidade: 'semanal',
      rrule: 'FREQ=WEEKLY',
      modo: 'depois_feita',
      janela_dias: 1,
      proxima_data: em(7),
    }),
    itemDemo('presente', 'Comprar o presente da avó', {
      janela_dias: 7,
      quem: 'nuno',
      proxima_data: em(4),
    }),
    // Agendamentos
    itemDemo('dentista', 'Dentista', {
      tipo: 'agendamento',
      quem: 'nuno',
      proxima_data: em(3),
      hora: '15:00:00',
      duracao_min: 60,
      para_calendario: true,
    }),
    itemDemo('obstetricia', 'Consulta obstetrícia', {
      tipo: 'agendamento',
      quem: 'ambos',
      proxima_data: em(5),
      hora: '10:30:00',
      duracao_min: 60,
      para_calendario: true,
      etiquetas: ['bebe'],
    }),
    itemDemo('aula', 'Aula de preparação para o parto', {
      tipo: 'agendamento',
      quem: 'ambos',
      proxima_data: em(9),
      hora: '18:30:00',
      duracao_min: 90,
      para_calendario: true,
      etiquetas: ['bebe'],
    }),
    itemDemo('consulta-mes', 'Consulta do primeiro mês', {
      tipo: 'agendamento',
      quem: 'rita',
      proxima_data: em(44 + 24),
      hora: '09:30:00',
      duracao_min: 45,
      para_calendario: true,
      local: 'Centro de saúde',
      etiquetas: ['bebe'],
    }),
  ]

  let n = 0
  const c = (
    item_id: string,
    dia: DataLocal,
    hora: string,
    feita_por: ChavePessoa | null,
  ): Conclusao => ({
    id: `h${n++}`,
    item_id,
    feita_por,
    feita_em: instanteEmLisboa(dia, hora).toISOString(),
    origem: feita_por ? 'app' : 'debito_direto',
    desfeita: false,
    anterior_proxima_data: null,
    anterior_adiado_para: null,
    anterior_proximo_quem: null,
  })
  const mesPassado = (d: number) => somarMeses(em(d), -1)
  const conclusoes: Conclusao[] = [
    c('toalhas', hoje, '09:00', 'rita'),
    c('lencois', em(-7), '10:15', 'rita'),
    c('lencois', em(-14), '11:00', 'nuno'),
    c('plantas', em(-7), '19:30', 'rita'),
    c('vidro', em(-5), '21:00', 'nuno'),
    c('condominio', mesPassado(-1), '20:15', 'nuno'),
    c('eletricidade', mesPassado(3), '06:00', null),
    c('internet', mesPassado(5), '13:40', 'nuno'),
    c('frigorifico', mesPassado(0), '18:00', 'nuno'),
    c('exaustor', em(-85), '17:30', 'rita'),
  ]

  const subpassos: Subpasso[] = [
    { id: 's1', item_id: 'frigorifico', texto: 'Tirar tudo', feito: false, ordem: 0 },
    { id: 's2', item_id: 'frigorifico', texto: 'Lavar as prateleiras', feito: false, ordem: 1 },
    {
      id: 's3',
      item_id: 'frigorifico',
      texto: 'Deitar fora o que passou do prazo',
      feito: false,
      ordem: 2,
    },
  ]

  const nfc: NfcTag[] = [
    { id: 'n1', slug: 'porta', item_id: 'vidro', sitio: 'Porta de entrada' },
    { id: 'n2', slug: 'exaustor', item_id: 'exaustor', sitio: 'Exaustor da cozinha' },
    { id: 'n3', slug: 'biberoes', item_id: 'biberoes', sitio: 'Esterilizador' },
  ]

  const t = instanteEmLisboa(hoje, '08:00').toISOString()
  const compra = (
    id: string,
    nome: string,
    seccao: CompraItem['seccao'],
    campos: Partial<CompraItem> = {},
  ) => ({
    ...novaLinha({ nome, seccao }, id, t),
    agregado_id: 'demo',
    ...campos,
  })
  const compras: CompraItem[] = [
    compra('leite', 'Leite', 'laticinios', { frequente: true, quantidade: '6' }),
    compra('ovos', 'Ovos', 'laticinios', { frequente: true, quantidade: '12' }),
    compra('pao', 'Pão', 'padaria', { frequente: true, riscado: true }),
    compra('bananas', 'Bananas', 'fruta', { frequente: true, na_lista: false }),
    compra('detergente', 'Detergente da loiça', 'limpeza', { frequente: true }),
    compra('fraldas', 'Fraldas tamanho 1', 'bebe', { frequente: true, na_lista: false }),
    compra('cafe', 'Café', 'mercearia', { frequente: true }),
    compra('iogurtes', 'Iogurtes naturais', 'laticinios', { frequente: true, na_lista: false }),
    compra('papel', 'Papel higiénico', 'higiene', { frequente: true, na_lista: false }),
    compra('tomates', 'Tomates', 'legumes', { quantidade: '1 kg' }),
  ]

  const receita = (
    id: string,
    titulo: string,
    fonte: string,
    etiquetas: string[],
    ingredientes: string[],
    opinioes: Receita['opinioes'],
    link: string | null = null,
  ): Receita => ({
    id,
    titulo,
    fonte,
    etiquetas,
    ingredientes,
    opinioes,
    link,
    notas: null,
    foto_path: null,
    criado_em: t,
  })
  const receitas: Receita[] = [
    receita(
      'caril',
      'Caril de grão com espinafres',
      'site',
      ['vegetariano'],
      ['Grão-de-bico cozido', 'Espinafres', 'Leite de coco', 'Caril em pó'],
      { rita: 'repetir', nuno: 'talvez' },
      'https://exemplo.invalid/caril',
    ),
    receita(
      'bacalhau',
      'Bacalhau à Brás',
      'livro da avó',
      ['peixe'],
      ['Bacalhau desfiado', 'Batata palha', 'Ovos', 'Cebola', 'Azeitonas'],
      { nuno: 'repetir', rita: 'repetir' },
    ),
    receita(
      'risotto',
      'Risotto de cogumelos',
      'Instagram',
      ['vegetariano'],
      ['Arroz arbóreo', 'Cogumelos', 'Parmesão', 'Caldo de legumes'],
      {},
    ),
    receita(
      'shakshuka',
      'Shakshuka',
      'site',
      ['ovos'],
      ['Ovos', 'Tomate pelado', 'Pimento', 'Cominhos'],
      {},
    ),
  ]

  const atividade = (id: string, faixa: Atividade['faixa'], texto: string, ordem: number) => ({
    id,
    faixa,
    texto,
    ordem,
    experimentada_em: null,
  })
  const atividades: Atividade[] = [
    atividade('a1', '0-3', 'Tempo de barriga para baixo', 1),
    atividade('a2', '0-3', 'Ler em voz alta todos os dias', 2),
    atividade('a3', '0-3', 'Primeiro passeio ao ar livre', 3),
    atividade('a4', '0-3', 'Mostrar imagens a preto e branco', 4),
    atividade('a5', '0-3', 'Primeiro banho juntos', 5),
    atividade('a6', '0-3', 'Cantar a mesma canção ao deitar', 6),
    atividade('a7', '3-6', 'Brincar ao espelho', 1),
    atividade('a8', '3-6', 'Agarrar um brinquedo de pano', 2),
    atividade('a9', '6-9', 'Esconde-esconde com uma fralda', 1),
    atividade('a10', '9-12', 'Empilhar copos', 1),
  ]

  const vacinas: Vacina[] = [
    { id: 'v1', nome: 'Vacina do nascimento', idade: 'ao nascer', feita_em: null, ordem: 1 },
    { id: 'v2', nome: 'Vacinas dos 2 meses', idade: '2 meses', feita_em: null, ordem: 2 },
    { id: 'v3', nome: 'Vacinas dos 4 meses', idade: '4 meses', feita_em: null, ordem: 3 },
  ]

  // Modo noite: horas reais (o cronómetro corre a sério), a contar de agora.
  const ha = (min: number) => new Date(Date.now() - min * 60_000).toISOString()
  const registos: Registo[] = [
    { id: 'r1', tipo: 'mamada', inicio: ha(190), fim: ha(170), nota: null },
    { id: 'r2', tipo: 'fralda', inicio: ha(165), fim: ha(165), nota: null },
    { id: 'r3', tipo: 'sono', inicio: ha(160), fim: ha(40), nota: null },
  ]

  return {
    itens,
    conclusoes,
    subpassos,
    nfc,
    compras,
    receitas,
    nascimento: em(44),
    atividades,
    marcos: [],
    vacinas,
    registos,
  }
}
