import { useEffect, useMemo } from 'react'
import { create } from 'zustand'
import { get as lerIdb, set as gravarIdb } from 'idb-keyval'
import { supabase } from '../supabase/cliente'
import {
  ehErroDeRede,
  esvaziar,
  juntar,
  opsAdicionar,
  opsIngredientes,
  opsTirarIngredientes,
  opsLimparRiscados,
  vista,
  type Operacao,
  type ResultadoEnvio,
} from '../offline/compras'
import type { CompraItem, Compras } from './tipos'

const CHAVE = 'cpc-compras-v1'

interface Estado {
  servidor: CompraItem[]
  fila: Operacao[]
  online: boolean
  carregado: boolean
}

const useEstado = create<Estado>(() => ({
  servidor: [],
  fila: [],
  online: typeof navigator === 'undefined' ? true : navigator.onLine,
  carregado: false,
}))

const guardar = () => {
  const { servidor, fila } = useEstado.getState()
  void gravarIdb(CHAVE, { servidor, fila })
}

function acrescentar(ops: Operacao[]) {
  if (!ops.length) return
  useEstado.setState((s) => ({ fila: ops.reduce(juntar, s.fila) }))
  guardar()
  void sincronizar()
}

async function enviar(op: Operacao): Promise<ResultadoEnvio> {
  const pedido =
    op.tipo === 'inserir'
      ? supabase.from('compra_item').upsert({
          id: op.linha.id,
          nome: op.linha.nome,
          seccao: op.linha.seccao,
          quantidade: op.linha.quantidade,
          frequente: op.linha.frequente,
          riscado: op.linha.riscado,
          na_lista: op.linha.na_lista,
          origem_receita_id: op.linha.origem_receita_id,
        })
      : op.tipo === 'atualizar'
        ? supabase.from('compra_item').update(op.campos).eq('id', op.id)
        : supabase.from('compra_item').delete().eq('id', op.id)
  try {
    const { error } = await pedido
    if (!error) return 'ok'
    if (ehErroDeRede(error.message)) return 'sem_rede'
    console.warn('[compras] alteração rejeitada', op, error.message)
    return 'rejeitado'
  } catch (e) {
    return ehErroDeRede(String(e)) ? 'sem_rede' : 'rejeitado'
  }
}

let aSincronizar: Promise<void> | null = null

/** Envia a fila e lê a lista do servidor. Uma de cada vez. */
export function sincronizar(): Promise<void> {
  aSincronizar ??= (async () => {
    try {
      const fila = useEstado.getState().fila
      if (fila.length) {
        const resto = await esvaziar(fila, enviar)
        const enviados = fila.length - resto.length
        useEstado.setState((s) => ({ fila: s.fila.slice(enviados) }))
        if (resto.length) {
          useEstado.setState({ online: false })
          return
        }
      }
      const { data, error } = await supabase.from('compra_item').select('*').order('criado_em')
      if (error) {
        if (ehErroDeRede(error.message)) useEstado.setState({ online: false })
        return
      }
      useEstado.setState({ servidor: data, online: true })
    } finally {
      guardar()
      aSincronizar = null
    }
  })()
  return aSincronizar
}

/** Compras reais: lista no IndexedDB, fila de alterações e sincronização quando há rede. */
export function useComprasSupabase(ativo: boolean): Compras {
  const { servidor, fila, online } = useEstado()

  useEffect(() => {
    if (!ativo) return
    let vivo = true
    void lerIdb<Pick<Estado, 'servidor' | 'fila'>>(CHAVE).then((guardado) => {
      if (!vivo) return
      if (guardado && !useEstado.getState().carregado) useEstado.setState(guardado)
      useEstado.setState({ carregado: true })
      void sincronizar()
    })
    const ligou = () => {
      useEstado.setState({ online: true })
      void sincronizar()
    }
    const desligou = () => useEstado.setState({ online: false })
    const visivel = () => document.visibilityState === 'visible' && void sincronizar()
    window.addEventListener('online', ligou)
    window.addEventListener('offline', desligou)
    document.addEventListener('visibilitychange', visivel)
    return () => {
      vivo = false
      window.removeEventListener('online', ligou)
      window.removeEventListener('offline', desligou)
      document.removeEventListener('visibilitychange', visivel)
    }
  }, [ativo])

  const itens = useMemo(() => vista(servidor, fila), [servidor, fila])

  return useMemo<Compras>(() => {
    const atual = () => vista(useEstado.getState().servidor, useEstado.getState().fila)
    const atualizar = (id: string, campos: Extract<Operacao, { tipo: 'atualizar' }>['campos']) =>
      acrescentar([{ tipo: 'atualizar', id, campos }])
    return {
      itens,
      pendentes: fila.length,
      online,
      adicionar: (novo) =>
        acrescentar(opsAdicionar(atual(), novo, crypto.randomUUID(), new Date().toISOString())),
      riscar: (id, riscado) => atualizar(id, { riscado }),
      aAcabar: (id) => atualizar(id, { na_lista: true, riscado: false }),
      frequente: (id, frequente) => {
        // Sair da despensa sem estar na lista: já não serve para nada.
        const l = atual().find((x) => x.id === id)
        if (!frequente && l && !l.na_lista) acrescentar([{ tipo: 'apagar', id }])
        else atualizar(id, { frequente })
      },
      limparRiscados: () => acrescentar(opsLimparRiscados(atual())),
      apagar: (id) => {
        const l = atual().find((x) => x.id === id)
        acrescentar(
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
        acrescentar(
          opsIngredientes(
            atual(),
            receitaId,
            ingredientes,
            () => crypto.randomUUID(),
            new Date().toISOString(),
          ),
        ),
      tirarIngredientes: (receitaId) => acrescentar(opsTirarIngredientes(atual(), receitaId)),
    }
  }, [itens, fila.length, online])
}
