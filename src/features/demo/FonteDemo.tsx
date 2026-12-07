import { useMemo, type ReactNode } from 'react'
import { ContextoDados } from '@/core/dados/contexto'
import type { Compras, Dados } from '@/core/dados/tipos'
import { opsAdicionar, opsLimparRiscados, type Operacao } from '@/core/offline/compras'
import { usePessoas } from '@/core/pessoas/pessoas'
import { agoraDe, novoId, useDemo } from './store'

const NOMES = { nuno: 'Nuno', rita: 'Rita' }

/** Os ecrãs reais (Hoje, Tarefas, Compras) alimentados pelos dados fictícios. */
export function FonteDemo({ children }: { children: ReactNode }) {
  const s = useDemo()
  const { eu } = usePessoas()
  const quem = eu?.chave ?? 'nuno'

  const { hoje, hora } = s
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
    }
    return {
      eu: quem,
      nomes: NOMES,
      agora: () => agoraDe({ hoje, hora }),
      aCarregar: false,
      itens: s.itens,
      conclusoes: s.conclusoes,
      pausas: s.pausa ? [s.pausa] : [],
      subpassos: s.subpassos,
      nfc: s.nfc,
      tratar: async (item) => st().tratar(item.id, quem),
      desfazer: async (id) => st().desfazer(id),
      adiar: async (item, dias) => st().adiar(item.id, dias),
      desligarPausa: async () => st().desligarPausa(),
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
    hoje,
    hora,
    quem,
  ])

  return <ContextoDados.Provider value={valor}>{children}</ContextoDados.Provider>
}
