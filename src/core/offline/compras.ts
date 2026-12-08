import type { CompraItem, NovoCompra } from '../dados/tipos'

/**
 * Compras sem rede (secção 7.2): cada alteração é uma operação numa fila guardada no
 * dispositivo (IndexedDB). A lista que se vê é a do servidor com a fila aplicada por cima.
 * Quando a rede volta, a fila é enviada por ordem. Os ids novos são gerados no telemóvel,
 * por isso reenviar uma inserção não duplica (upsert).
 */
export type CamposCompra = Partial<
  Pick<CompraItem, 'nome' | 'seccao' | 'quantidade' | 'frequente' | 'riscado' | 'na_lista'>
>

export type Operacao =
  | { tipo: 'inserir'; linha: CompraItem }
  | { tipo: 'atualizar'; id: string; campos: CamposCompra }
  | { tipo: 'apagar'; id: string }

export function aplicar(linhas: CompraItem[], op: Operacao): CompraItem[] {
  switch (op.tipo) {
    case 'inserir':
      return [...linhas.filter((l) => l.id !== op.linha.id), op.linha]
    case 'atualizar':
      return linhas.map((l) => (l.id === op.id ? { ...l, ...op.campos } : l))
    case 'apagar':
      return linhas.filter((l) => l.id !== op.id)
  }
}

export const vista = (servidor: CompraItem[], fila: Operacao[]) => fila.reduce(aplicar, servidor)

const normal = (s: string) =>
  s.trim().toLocaleLowerCase('pt-PT').normalize('NFD').replace(/\p{M}/gu, '')

/** Linha nova, completa para se ver logo (o servidor preenche o resto ao gravar). */
export function novaLinha(novo: NovoCompra, id: string, agora: string): CompraItem {
  return {
    id,
    nome: novo.nome.trim(),
    seccao: novo.seccao,
    quantidade: novo.quantidade?.trim() || null,
    frequente: false,
    riscado: false,
    na_lista: true,
    origem_receita_id: novo.origem_receita_id ?? null,
    agregado_id: '',
    criado_em: agora,
    atualizado_em: agora,
    criado_por: null,
  }
}

/** Adicionar: se já existe (na despensa ou na lista), volta à lista em vez de duplicar. */
export function opsAdicionar(
  linhas: CompraItem[],
  novo: NovoCompra,
  id: string,
  agora: string,
): Operacao[] {
  if (!novo.nome.trim()) return []
  const existente = linhas.find((l) => normal(l.nome) === normal(novo.nome))
  if (existente)
    return [
      {
        tipo: 'atualizar',
        id: existente.id,
        campos: {
          na_lista: true,
          riscado: false,
          ...(novo.quantidade?.trim() ? { quantidade: novo.quantidade.trim() } : {}),
        },
      },
    ]
  return [{ tipo: 'inserir', linha: novaLinha(novo, id, agora) }]
}

/** "Limpar riscados": os frequentes voltam à despensa, os outros desaparecem. */
export function opsLimparRiscados(linhas: CompraItem[]): Operacao[] {
  return linhas
    .filter((l) => l.na_lista && l.riscado)
    .map((l) =>
      l.frequente
        ? {
            tipo: 'atualizar',
            id: l.id,
            campos: { riscado: false, na_lista: false, quantidade: null },
          }
        : { tipo: 'apagar', id: l.id },
    )
}

/**
 * "Ingredientes para as compras" (secção 7.4): cada ingrediente entra na lista com a receita
 * de origem (aparece em "Receitas · nome"). O que já está na lista por comprar não se repete.
 */
export function opsIngredientes(
  linhas: CompraItem[],
  receitaId: string,
  ingredientes: string[],
  novoId: () => string,
  agora: string,
): Operacao[] {
  const jaNaLista = new Set(
    linhas.filter((l) => l.na_lista && !l.riscado).map((l) => normal(l.nome)),
  )
  const ops: Operacao[] = []
  for (const texto of ingredientes) {
    const n = normal(texto)
    if (!n || jaNaLista.has(n)) continue
    jaNaLista.add(n)
    ops.push({
      tipo: 'inserir',
      linha: novaLinha(
        { nome: texto, seccao: 'outros', origem_receita_id: receitaId },
        novoId(),
        agora,
      ),
    })
  }
  return ops
}

/** Os ingredientes desta receita estão na lista. */
export const ingredientesNasCompras = (linhas: CompraItem[], receitaId: string) =>
  linhas.some((l) => l.na_lista && l.origem_receita_id === receitaId)

/** Tirar os ingredientes da receita da lista (o botão alterna). */
export const opsTirarIngredientes = (linhas: CompraItem[], receitaId: string): Operacao[] =>
  linhas
    .filter((l) => l.na_lista && l.origem_receita_id === receitaId)
    .map((l) =>
      l.frequente
        ? { tipo: 'atualizar', id: l.id, campos: { na_lista: false, riscado: false } }
        : { tipo: 'apagar', id: l.id },
    )

/** Junta atualizações seguidas ao mesmo item, para a fila não crescer sem rede. */
export function juntar(fila: Operacao[], op: Operacao): Operacao[] {
  const ultima = fila.at(-1)
  if (op.tipo === 'atualizar' && ultima?.tipo === 'atualizar' && ultima.id === op.id)
    return [...fila.slice(0, -1), { ...ultima, campos: { ...ultima.campos, ...op.campos } }]
  if (op.tipo === 'atualizar' && ultima?.tipo === 'inserir' && ultima.linha.id === op.id)
    return [...fila.slice(0, -1), { tipo: 'inserir', linha: { ...ultima.linha, ...op.campos } }]
  if (op.tipo === 'apagar' && ultima?.tipo === 'inserir' && ultima.linha.id === op.id)
    return fila.slice(0, -1)
  return [...fila, op]
}

export type ResultadoEnvio = 'ok' | 'sem_rede' | 'rejeitado'

/**
 * Envia a fila por ordem. Para no primeiro erro de rede (o resto fica para depois);
 * uma operação rejeitada pelo servidor (ex.: o item já foi apagado) é descartada.
 */
export async function esvaziar(
  fila: Operacao[],
  enviar: (op: Operacao) => Promise<ResultadoEnvio>,
): Promise<Operacao[]> {
  let resto = fila
  while (resto.length) {
    const r = await enviar(resto[0]!)
    if (r === 'sem_rede') break
    resto = resto.slice(1)
  }
  return resto
}

/** Erros de fetch (sem rede) nos vários browsers. */
export const ehErroDeRede = (mensagem: string) =>
  /failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(mensagem)
