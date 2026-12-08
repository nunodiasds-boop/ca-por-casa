import { useMemo, type ReactNode } from 'react'
import { ContextoDados } from '@/core/dados/contexto'
import type { Compras, Dados } from '@/core/dados/tipos'
import {
  opsAdicionar,
  opsIngredientes,
  opsLimparRiscados,
  opsTirarIngredientes,
  type Operacao,
} from '@/core/offline/compras'
import { usePessoas } from '@/core/pessoas/pessoas'
import { agoraDe, novoId, useDemo } from './store'
import { caminhoMiniatura, prepararFoto } from '@/core/fotos/fotos'
import type { Bebe, Fotos, Receitas } from '@/core/dados/tipos'
import { desligarPausaFerias, useModulosDemo } from './modulosDemo'

/** Fotografias da demonstração: reduzidas a sério, mas só em memória (somem ao recarregar). */
const fotosDemo = new Map<string, string>()
const FOTOS: Fotos = {
  enviar: async (modulo, ficheiro) => {
    const { grande, miniatura } = await prepararFoto(ficheiro)
    const caminho = `demo/${modulo}/${novoId()}.webp`
    fotosDemo.set(caminho, URL.createObjectURL(grande))
    fotosDemo.set(caminhoMiniatura(caminho), URL.createObjectURL(miniatura))
    return caminho
  },
  url: async (caminho, miniatura) => {
    const u = fotosDemo.get(miniatura ? caminhoMiniatura(caminho) : caminho)
    if (!u) throw new Error('Fotografia da demonstração já não existe')
    return u
  },
  apagar: async (caminho) => {
    for (const c of [caminho, caminhoMiniatura(caminho)]) {
      const u = fotosDemo.get(c)
      if (u) URL.revokeObjectURL(u)
      fotosDemo.delete(c)
    }
  },
}

const NOMES = { nuno: 'Nuno', rita: 'Rita' }

/** Os ecrãs reais (Hoje, Tarefas, Compras) alimentados pelos dados fictícios. */
export function FonteDemo({ children }: { children: ReactNode }) {
  const s = useDemo()
  const { eu } = usePessoas()
  const quem = eu?.chave ?? 'nuno'

  const { hoje, hora } = s
  const m = useModulosDemo()
  const valor = useMemo<Dados>(() => {
    const st = useDemo.getState
    const op = (ops: Operacao[]) => st().operarCompras(ops)
    const compras: Compras = {
      itens: s.compras,
      pendentes: s.pendentes,
      online: !s.semRede,
      adicionar: (novo) => op(opsAdicionar(st().compras, novo, novoId(), new Date().toISOString())),
      riscar: (id, riscado) => op([{ tipo: 'atualizar', id, campos: { riscado } }]),
      aAcabar: (id) => op([{ tipo: 'atualizar', id, campos: { na_lista: true, riscado: false } }]),
      frequente: (id, frequente) => {
        const l = st().compras.find((x) => x.id === id)
        op(
          !frequente && l && !l.na_lista
            ? [{ tipo: 'apagar', id }]
            : [{ tipo: 'atualizar', id, campos: { frequente } }],
        )
      },
      limparRiscados: () => op(opsLimparRiscados(st().compras)),
      apagar: (id) => {
        const l = st().compras.find((x) => x.id === id)
        op(
          l?.frequente
            ? [
                {
                  tipo: 'atualizar',
                  id,
                  campos: { na_lista: false, riscado: false, quantidade: null },
                },
              ]
            : [{ tipo: 'apagar', id }],
        )
      },
      juntarIngredientes: (receitaId, ingredientes) =>
        op(
          opsIngredientes(st().compras, receitaId, ingredientes, novoId, new Date().toISOString()),
        ),
      tirarIngredientes: (receitaId) => op(opsTirarIngredientes(st().compras, receitaId)),
    }
    type Estado = ReturnType<typeof useDemo.getState>
    const mudar = (p: Partial<Estado> | ((x: Estado) => Partial<Estado>)) => {
      useDemo.setState(p)
    }
    const receitas: Receitas = {
      lista: s.receitas,
      aCarregar: false,
      guardar: async (campos, id) => {
        const novo = id ?? novoId()
        mudar((x) => ({
          receitas: id
            ? x.receitas.map((r) => (r.id === id ? { ...r, ...campos } : r))
            : [
                ...x.receitas,
                { ...campos, id: novo, opinioes: {}, criado_em: new Date().toISOString() },
              ],
        }))
        return novo
      },
      apagar: async (id) => {
        const foto = st().receitas.find((r) => r.id === id)?.foto_path
        if (foto) await FOTOS.apagar(foto)
        mudar((x) => ({
          receitas: x.receitas.filter((r) => r.id !== id),
          compras: x.compras.map((c) =>
            c.origem_receita_id === id ? { ...c, origem_receita_id: null } : c,
          ),
        }))
      },
      opinar: async (receitaId, valor) =>
        mudar((x) => ({
          receitas: x.receitas.map((r) => {
            if (r.id !== receitaId) return r
            const opinioes = { ...r.opinioes }
            if (valor) opinioes[quem] = valor
            else delete opinioes[quem]
            return { ...r, opinioes }
          }),
        })),
    }
    const agoraIso = () => new Date().toISOString()
    const bebe: Bebe = {
      nascimento: s.nascimento,
      nascido: s.nascido,
      atividades: s.atividades,
      marcos: s.marcos,
      vacinas: s.vacinas,
      registos: s.registos,
      aCarregar: false,
      experimentar: async (id, data) =>
        mudar((x) => ({
          atividades: x.atividades.map((a) => (a.id === id ? { ...a, experimentada_em: data } : a)),
        })),
      adicionarAtividade: async (faixa, texto) =>
        mudar((x) => ({
          atividades: [
            ...x.atividades,
            {
              id: novoId(),
              faixa,
              texto,
              experimentada_em: null,
              ordem: x.atividades.filter((a) => a.faixa === faixa).length + 1,
            },
          ],
        })),
      apagarAtividade: async (id) =>
        mudar((x) => ({ atividades: x.atividades.filter((a) => a.id !== id) })),
      guardarMarco: async (campos, id) =>
        mudar((x) => ({
          marcos: id
            ? x.marcos.map((m) => (m.id === id ? { ...m, ...campos } : m))
            : [...x.marcos, { ...campos, id: novoId() }],
        })),
      apagarMarco: async (id) => {
        const foto = st().marcos.find((m) => m.id === id)?.foto_path
        if (foto) await FOTOS.apagar(foto)
        mudar((x) => ({ marcos: x.marcos.filter((m) => m.id !== id) }))
      },
      definirNascimento: async (data) => mudar({ nascimento: data, nascido: true }),
      adicionarVacina: async (nome, idade) =>
        mudar((x) => ({
          vacinas: [
            ...x.vacinas,
            { id: novoId(), nome, idade, feita_em: null, ordem: x.vacinas.length + 1 },
          ],
        })),
      marcarVacina: async (id, data) =>
        mudar((x) => ({
          vacinas: x.vacinas.map((v) => (v.id === id ? { ...v, feita_em: data } : v)),
        })),
      apagarVacina: async (id) => mudar((x) => ({ vacinas: x.vacinas.filter((v) => v.id !== id) })),
      comecar: async (tipo) =>
        mudar((x) => {
          if (tipo !== 'fralda' && x.registos.some((r) => r.tipo === tipo && !r.fim)) return {}
          const inicio = agoraIso()
          return {
            registos: [
              { id: novoId(), tipo, inicio, fim: tipo === 'fralda' ? inicio : null, nota: null },
              ...x.registos,
            ],
          }
        }),
      parar: async (id) =>
        mudar((x) => ({
          registos: x.registos.map((r) => (r.id === id && !r.fim ? { ...r, fim: agoraIso() } : r)),
        })),
      apagarRegisto: async (id) =>
        mudar((x) => ({ registos: x.registos.filter((r) => r.id !== id) })),
    }
    return {
      eu: quem,
      nomes: NOMES,
      agora: () => agoraDe({ hoje, hora }),
      aCarregar: false,
      itens: s.itens,
      conclusoes: s.conclusoes,
      pausas: [...(s.pausa ? [s.pausa] : []), ...m.pausas],
      subpassos: s.subpassos,
      nfc: s.nfc,
      tratar: async (item, origem) => st().tratar(item.id, quem, origem),
      desfazer: async (id) => st().desfazer(id),
      adiar: async (item, dias) => st().adiar(item.id, dias),
      desligarPausa: async (p) =>
        p.tipo === 'ferias' ? desligarPausaFerias(p, st().hoje) : st().desligarPausa(),
      ligarModoBebe: async (inicio, fim) => {
        useDemo.setState({ pausa: { id: 'pausa', tipo: 'bebe', inicio, fim, ativa: true } })
      },
      ferias: m.ferias,
      guardados: m.guardados,
      casa: m.casa,
      nos: m.nos,
      notificacoes: m.notificacoes,
      autocolantes: m.autocolantes,
      guardarItem: async (campos, id) => st().guardarItem(campos, id),
      apagarItem: async (id) => st().apagarItem(id),
      adicionarSubpasso: async (itemId, texto) => st().adicionarSubpasso(itemId, texto),
      marcarSubpasso: async (id, feito) => st().marcarSubpasso(id, feito),
      apagarSubpasso: async (id) => st().apagarSubpasso(id),
      compras,
      calendarios: {
        ligacoes: s.ligacoes,
        interruptores: s.interruptores,
        ligar: async () => st().ligarGoogle(quem, true),
        desligar: async () => st().ligarGoogle(quem, false),
        definirInterruptor: async (chave, ligado) => st().definirInterruptor(chave, ligado),
        sincronizar: async () => undefined,
      },
      receitas,
      bebe,
      fotos: FOTOS,
    }
  }, [
    s.ligacoes,
    s.interruptores,
    s.compras,
    s.pendentes,
    s.semRede,
    s.itens,
    s.conclusoes,
    s.pausa,
    s.subpassos,
    s.nfc,
    s.receitas,
    s.nascimento,
    s.nascido,
    s.atividades,
    s.marcos,
    s.vacinas,
    s.registos,
    hoje,
    hora,
    quem,
    m,
  ])

  return <ContextoDados.Provider value={valor}>{children}</ContextoDados.Provider>
}
