import { somarDias, type DataLocal } from '@/core/recorrencia'
import { MALA_SUGERIDA } from '@/core/ferias/mala'
import type {
  Guardado,
  ItemModelo,
  LinhaMala,
  RegistoCasa,
  RegistoNos,
  Reserva,
  Viagem,
} from '@/core/dados/tipos'

/** Dados fictícios do Dia 6 (Férias, Guardados, Casa, Nós). Nada disto vai para a base de dados. */
export interface DadosDemo6 {
  viagens: Viagem[]
  mala: LinhaMala[]
  reservas: Reserva[]
  modelos: ItemModelo[]
  guardados: Guardado[]
  casa: RegistoCasa[]
  nos: RegistoNos[]
}

export function gerarDemo6(hoje: DataLocal): DadosDemo6 {
  const em = (dias: number) => somarDias(hoje, dias)
  const criado = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString()

  const viagens: Viagem[] = [
    {
      id: 'v-acores',
      destino: 'Açores',
      inicio: em(10),
      fim: em(16),
      notas: 'Voo às 7h. Levar o carregador do carro.',
    },
    {
      id: 'v-avos',
      destino: 'Casa dos avós, Viseu',
      inicio: em(70),
      fim: em(73),
      notas: null,
    },
  ]
  const mala: LinhaMala[] = MALA_SUGERIDA.base.slice(0, 6).map((texto, ordem) => ({
    id: `m-${ordem}`,
    viagem_id: 'v-acores',
    texto,
    feito: ordem < 2,
    ordem,
  }))
  const reservas: Reserva[] = [
    {
      id: 'r-voo',
      viagem_id: 'v-acores',
      texto: 'Voo Lisboa – Ponta Delgada · reserva XK3P9Q',
      link: 'https://exemplo.invalid/voo',
      ficheiro_path: null,
    },
    {
      id: 'r-casa',
      viagem_id: 'v-acores',
      texto: 'Casa de campo em Furnas',
      link: null,
      ficheiro_path: null,
    },
  ]
  const modelos: ItemModelo[] = (['base', 'bebe'] as const).flatMap((modelo) =>
    MALA_SUGERIDA[modelo].map((texto, ordem) => ({
      id: `mod-${modelo}-${ordem}`,
      modelo,
      texto,
      ordem,
    })),
  )

  const guardados: Guardado[] = [
    {
      id: 'g-berco',
      tipo: 'presente',
      titulo: 'Berço de madeira',
      url: 'https://exemplo.invalid/berco',
      preview_json: {
        titulo: 'Berço de madeira com colchão',
        imagem: null,
        descricao: 'Pinho maciço, regulável em altura.',
        site: 'Loja do Bebé',
      },
      etiquetas: ['bebé'],
      para_quem: 'Bebé',
      criado_em: criado(2),
    },
    {
      id: 'g-trilho',
      tipo: 'link',
      titulo: 'Trilho da Lagoa do Fogo',
      url: 'https://exemplo.invalid/trilho',
      preview_json: {
        titulo: 'Trilho da Lagoa do Fogo',
        imagem: null,
        descricao: 'Percurso de 4 km, dificuldade média.',
        site: 'Visitar Açores',
      },
      etiquetas: ['férias'],
      para_quem: null,
      criado_em: criado(5),
    },
    {
      id: 'g-prateleira',
      tipo: 'ideia',
      titulo: 'Prateleira para os livros do bebé no quarto',
      url: null,
      preview_json: null,
      etiquetas: ['casa'],
      para_quem: null,
      criado_em: criado(9),
    },
  ]

  const casa: RegistoCasa[] = [
    {
      id: 'c-loica',
      tipo: 'garantia',
      titulo: 'Máquina da loiça',
      dados_json: { compra: somarDias(em(20), -730), meses: 24, notas: 'Loja: Worten' },
      fim_garantia: em(20),
      ficheiro_path: null,
    },
    {
      id: 'c-frigo',
      tipo: 'garantia',
      titulo: 'Frigorífico',
      dados_json: { compra: somarDias(hoje, -200), meses: 36 },
      fim_garantia: somarDias(somarDias(hoje, -200), 1095),
      ficheiro_path: null,
    },
    {
      id: 'c-luz',
      tipo: 'contrato',
      titulo: 'Eletricidade',
      dados_json: {
        entidade: 'Fornecedor de luz',
        cliente: '000 111 222',
        telefone: '800 000 000',
      },
      fim_garantia: null,
      ficheiro_path: null,
    },
    {
      id: 'c-net',
      tipo: 'contrato',
      titulo: 'Internet',
      dados_json: { entidade: 'Operador', cliente: 'CL-12345' },
      fim_garantia: null,
      ficheiro_path: null,
    },
    {
      id: 'c-manual',
      tipo: 'manual',
      titulo: 'Esquentador',
      dados_json: { link: 'https://exemplo.invalid/manual-esquentador.pdf' },
      fim_garantia: null,
      ficheiro_path: null,
    },
    {
      id: 'c-canalizador',
      tipo: 'contacto',
      titulo: 'Canalizador (Sr. Manuel)',
      dados_json: { telefone: '910 000 000' },
      fim_garantia: null,
      ficheiro_path: null,
    },
    {
      id: 'c-wifi',
      tipo: 'codigo',
      titulo: 'Wi-Fi da casa',
      dados_json: { codigo: 'casa-exemplo-2026' },
      fim_garantia: null,
      ficheiro_path: null,
    },
    {
      id: 'c-alarme',
      tipo: 'codigo',
      titulo: 'Alarme',
      dados_json: { codigo: '0000' },
      fim_garantia: null,
      ficheiro_path: null,
    },
  ]

  const nos: RegistoNos[] = [
    {
      id: 'n-nome',
      tipo: 'decisao',
      texto: 'O quarto do bebé fica no escritório; o escritório passa para a sala.',
      data: somarDias(hoje, -12),
      feito: false,
      criado_em: criado(12),
    },
    {
      id: 'n-creche',
      tipo: 'conversa',
      texto: 'Creche ou avós no primeiro ano?',
      data: null,
      feito: false,
      criado_em: criado(3),
    },
    {
      id: 'n-carro',
      tipo: 'conversa',
      texto: 'Trocar de carro antes do verão',
      data: null,
      feito: true,
      criado_em: criado(20),
    },
    {
      id: 'n-casamento',
      tipo: 'data_especial',
      texto: 'Aniversário de casamento',
      data: '2021-06-12',
      feito: false,
      criado_em: criado(30),
    },
  ]

  return { viagens, mala, reservas, modelos, guardados, casa, nos }
}
