import { describe, expect, it } from 'vitest'
import {
  ingredientesNasCompras,
  opsIngredientes,
  opsTirarIngredientes,
  aplicar,
  esvaziar,
  juntar,
  novaLinha,
  opsAdicionar,
  opsLimparRiscados,
  vista,
  type Operacao,
} from './compras'

const t = '2026-12-07T10:00:00Z'
const linha = (id: string, nome: string, campos = {}) => ({
  ...novaLinha({ nome, seccao: 'outros' }, id, t),
  ...campos,
})

describe('fila de compras', () => {
  it('aplica a fila por cima da lista do servidor', () => {
    const servidor = [linha('a', 'Leite'), linha('b', 'Pão')]
    const fila: Operacao[] = [
      { tipo: 'atualizar', id: 'a', campos: { riscado: true } },
      { tipo: 'apagar', id: 'b' },
      { tipo: 'inserir', linha: linha('c', 'Café') },
    ]
    const v = vista(servidor, fila)
    expect(v.map((l) => [l.id, l.riscado])).toEqual([
      ['a', true],
      ['c', false],
    ])
  })

  it('adicionar um item que já existe põe-no de volta na lista, sem duplicar', () => {
    const linhas = [linha('a', 'Leite', { frequente: true, na_lista: false })]
    expect(opsAdicionar(linhas, { nome: ' leite ', seccao: 'outros' }, 'x', t)).toEqual([
      { tipo: 'atualizar', id: 'a', campos: { na_lista: true, riscado: false } },
    ])
    expect(
      opsAdicionar(linhas, { nome: 'Ovos', seccao: 'laticinios', quantidade: '12' }, 'x', t)[0],
    ).toMatchObject({ tipo: 'inserir', linha: { id: 'x', nome: 'Ovos', quantidade: '12' } })
    expect(opsAdicionar(linhas, { nome: '  ', seccao: 'outros' }, 'x', t)).toEqual([])
  })

  it('ignora acentos e maiúsculas ao procurar o existente', () => {
    const linhas = [linha('a', 'Café')]
    expect(opsAdicionar(linhas, { nome: 'cafe', seccao: 'outros' }, 'x', t)[0]).toMatchObject({
      id: 'a',
    })
  })

  it('limpar riscados: frequentes voltam à despensa, os outros saem', () => {
    const linhas = [
      linha('a', 'Leite', { frequente: true, riscado: true }),
      linha('b', 'Velas', { riscado: true }),
      linha('c', 'Pão'),
    ]
    const v = opsLimparRiscados(linhas).reduce(aplicar, linhas)
    expect(v.map((l) => [l.id, l.na_lista, l.riscado])).toEqual([
      ['a', false, false],
      ['c', true, false],
    ])
  })

  it('junta alterações seguidas ao mesmo item', () => {
    let fila: Operacao[] = []
    fila = juntar(fila, { tipo: 'inserir', linha: linha('a', 'Leite') })
    fila = juntar(fila, { tipo: 'atualizar', id: 'a', campos: { riscado: true } })
    expect(fila).toHaveLength(1)
    expect(fila[0]).toMatchObject({ tipo: 'inserir', linha: { riscado: true } })
    fila = juntar(fila, { tipo: 'apagar', id: 'a' })
    expect(fila).toEqual([])
    fila = juntar(fila, { tipo: 'atualizar', id: 'b', campos: { riscado: true } })
    fila = juntar(fila, { tipo: 'atualizar', id: 'b', campos: { riscado: false } })
    expect(fila).toEqual([{ tipo: 'atualizar', id: 'b', campos: { riscado: false } }])
  })

  it('para no primeiro erro de rede e mantém o resto por ordem', async () => {
    const fila: Operacao[] = [
      { tipo: 'apagar', id: '1' },
      { tipo: 'apagar', id: '2' },
      { tipo: 'apagar', id: '3' },
    ]
    const enviados: string[] = []
    const resto = await esvaziar(fila, async (op) => {
      const id = (op as { id: string }).id
      if (id === '2') return 'sem_rede'
      enviados.push(id)
      return 'ok'
    })
    expect(enviados).toEqual(['1'])
    expect(resto.map((o) => (o as { id: string }).id)).toEqual(['2', '3'])
  })

  it('descarta operações rejeitadas pelo servidor', async () => {
    const resto = await esvaziar([{ tipo: 'apagar', id: '1' }], async () => 'rejeitado')
    expect(resto).toEqual([])
  })
})

describe('ingredientes de receitas nas compras', () => {
  const agora = '2026-12-10T10:00:00Z'
  let n = 0
  const id = () => `n${n++}`

  it('entram na lista com a receita de origem e sem repetir o que já lá está', () => {
    const leite = novaLinha({ nome: 'Ovos', seccao: 'laticinios' }, 'ovos', agora)
    const ops = opsIngredientes(
      [leite],
      'shak',
      ['Ovos', 'Tomate pelado', 'tomate pelado', ' '],
      id,
      agora,
    )
    expect(ops).toHaveLength(1)
    const l = vista([leite], ops)
    expect(l.find((x) => x.nome === 'Tomate pelado')).toMatchObject({
      origem_receita_id: 'shak',
      na_lista: true,
    })
    expect(ingredientesNasCompras(l, 'shak')).toBe(true)
    expect(ingredientesNasCompras(l, 'outra')).toBe(false)
  })

  it('um item riscado não impede o ingrediente de voltar à lista', () => {
    const riscado = {
      ...novaLinha({ nome: 'Ovos', seccao: 'laticinios' }, 'o', agora),
      riscado: true,
    }
    expect(opsIngredientes([riscado], 'r', ['Ovos'], id, agora)).toHaveLength(1)
  })

  it('tocar outra vez tira os ingredientes da receita (os frequentes voltam à despensa)', () => {
    let l = vista([], opsIngredientes([], 'caril', ['Grão', 'Espinafres'], id, agora))
    l = l.map((x) => (x.nome === 'Grão' ? { ...x, frequente: true } : x))
    l = vista(l, opsTirarIngredientes(l, 'caril'))
    expect(l.map((x) => [x.nome, x.na_lista])).toEqual([['Grão', false]])
    expect(ingredientesNasCompras(l, 'caril')).toBe(false)
  })
})
