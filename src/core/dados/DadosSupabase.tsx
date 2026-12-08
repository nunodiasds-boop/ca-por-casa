import { useEffect, useMemo, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase/cliente'
import { usePessoas } from '../pessoas/pessoas'
import { adiarNoServidor, desfazerNoServidor, tratarNoServidor } from '../tarefas/acoes'
import { comparar, dataLocal, hojeEmLisboa, somarDias, tratar as tratarMotor } from '../recorrencia'
import type { ChavePessoa } from '../recorrencia'
import type { Tables } from '../supabase/database.types'
import { ContextoDados } from './contexto'
import { sincronizar, useComprasSupabase } from './comprasSupabase'
import { useCalendariosSupabase } from './calendariosSupabase'
import { useReceitasSupabase } from './receitasSupabase'
import { useBebeSupabase } from './bebeSupabase'
import { useFotosSupabase } from './fotosSupabase'
import {
  useAutocolantesSupabase,
  useCasaSupabase,
  useFeriasSupabase,
  useGuardadosSupabase,
  useNosSupabase,
} from './modulosSupabase'
import { useNotificacoesSupabase } from './notificacoesSupabase'
import type { Conclusao, Dados, Item } from './tipos'

const CAMPOS_CONCLUSAO =
  'id, item_id, feita_por, feita_em, origem, desfeita, anterior_proxima_data, anterior_adiado_para, anterior_proximo_quem'

type ConclusaoBd = Pick<
  Tables<'conclusao'>,
  | 'id'
  | 'item_id'
  | 'feita_por'
  | 'feita_em'
  | 'origem'
  | 'desfeita'
  | 'anterior_proxima_data'
  | 'anterior_adiado_para'
  | 'anterior_proximo_quem'
>

const falhou = (error: { message: string } | null) => {
  if (error) throw new Error(error.message)
}

/** Dados reais: TanStack Query + Supabase, atualizados ao vivo pelo Realtime (menos de 2 s). */
export function DadosSupabase({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const { pessoas, eu } = usePessoas()
  const ativo = !!eu

  const chavePorId = useMemo(
    () => new Map<string, ChavePessoa>(pessoas.map((p) => [p.id, p.chave])),
    [pessoas],
  )
  const nomes = useMemo(
    () => ({
      nuno: pessoas.find((p) => p.chave === 'nuno')?.nome ?? 'Nuno',
      rita: pessoas.find((p) => p.chave === 'rita')?.nome ?? 'Rita',
    }),
    [pessoas],
  )
  const paraMotor = (c: ConclusaoBd): Conclusao => ({
    ...c,
    feita_por: c.feita_por ? (chavePorId.get(c.feita_por) ?? null) : null,
  })

  const itens = useQuery({
    queryKey: ['itens'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase.from('item').select('*').eq('arquivado', false)
      falhou(error)
      return data!
    },
  })
  const conclusoes = useQuery({
    queryKey: ['conclusoes'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conclusao')
        .select(CAMPOS_CONCLUSAO)
        .order('feita_em', { ascending: false })
        .limit(2000)
      falhou(error)
      return data!
    },
  })
  const pausas = useQuery({
    queryKey: ['pausas'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pausa')
        .select('id, tipo, inicio, fim, ativa')
        .eq('ativa', true)
      falhou(error)
      return data!
    },
  })
  const subpassos = useQuery({
    queryKey: ['subpassos'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('item_subpasso')
        .select('id, item_id, texto, feito, ordem')
        .order('ordem')
      falhou(error)
      return data!
    },
  })
  const nfc = useQuery({
    queryKey: ['nfc'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase.from('nfc_tag').select('id, slug, item_id, sitio')
      falhou(error)
      return data!
    },
  })

  // Realtime: o que o outro faz chega aqui em menos de 2 s (critério do Dia 3).
  useEffect(() => {
    if (!ativo) return
    const canal = supabase
      .channel('cpc-dados')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'item' }, () =>
        qc.invalidateQueries({ queryKey: ['itens'] }),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conclusao' }, () =>
        qc.invalidateQueries({ queryKey: ['conclusoes'] }),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'compra_item' }, () => {
        void sincronizar()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'receita_opiniao' }, () =>
        qc.invalidateQueries({ queryKey: ['receitas'] }),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bebe_registo' }, () =>
        qc.invalidateQueries({ queryKey: ['bebe', 'registos'] }),
      )
      .subscribe((estado) => {
        // Ao (re)ligar, apanha o que mudou enquanto o canal esteve em baixo.
        if (estado === 'SUBSCRIBED') void qc.invalidateQueries()
      })
    return () => {
      void supabase.removeChannel(canal)
    }
  }, [ativo, qc])

  const compras = useComprasSupabase(ativo)
  const calendarios = useCalendariosSupabase(ativo)
  const receitas = useReceitasSupabase(ativo, eu, chavePorId)
  const bebe = useBebeSupabase(ativo, eu?.agregado_id ?? null)
  const fotos = useFotosSupabase(eu?.agregado_id ?? null)
  const ferias = useFeriasSupabase(ativo, eu?.agregado_id ?? null)
  const guardados = useGuardadosSupabase(ativo)
  const casa = useCasaSupabase(ativo)
  const nos = useNosSupabase(ativo)
  const notificacoes = useNotificacoesSupabase(ativo, eu?.id ?? null)
  const autocolantes = useAutocolantesSupabase(ativo, eu?.id ?? null)

  const valor = useMemo<Dados>(() => {
    const recarregar = (...chaves: string[]) =>
      Promise.all(chaves.map((k) => qc.invalidateQueries({ queryKey: [k] }))).then(() => undefined)
    const mexerItem = (id: string, campos: Partial<Item>) =>
      qc.setQueryData<Item[]>(['itens'], (l) =>
        l?.map((i) => (i.id === id ? { ...i, ...campos } : i)),
      )
    const meu = eu?.chave ?? 'nuno'

    return {
      eu: meu,
      nomes,
      agora: () => new Date(),
      aCarregar: itens.isLoading || conclusoes.isLoading,
      itens: itens.data ?? [],
      conclusoes: (conclusoes.data ?? []).map(paraMotor),
      pausas: pausas.data ?? [],
      subpassos: subpassos.data ?? [],
      nfc: nfc.data ?? [],
      tratar: async (item, origem = 'app') => {
        // Otimista: o cartão sai logo; se o servidor recusar, volta ao recarregar.
        mexerItem(item.id, tratarMotor(item, { quem: meu, agora: new Date() }).item)
        try {
          const c = await tratarNoServidor(supabase, item, meu, { origem })
          return paraMotor(c)
        } finally {
          void recarregar('itens', 'conclusoes')
        }
      },
      desfazer: async (id) => {
        try {
          await desfazerNoServidor(supabase, id)
        } finally {
          await recarregar('itens', 'conclusoes')
        }
      },
      adiar: async (item, dias) => {
        try {
          await adiarNoServidor(supabase, item, dias)
        } finally {
          await recarregar('itens')
        }
      },
      desligarPausa: async (p) => {
        // "Desligar" acaba a pausa ontem: as tarefas vencidas ficam "Hoje" (não ativa = false).
        const ontem = somarDias(hojeEmLisboa(), -1)
        const { error } =
          comparar(ontem, dataLocal(p.inicio)) < 0
            ? await supabase.from('pausa').update({ ativa: false }).eq('id', p.id)
            : await supabase.from('pausa').update({ fim: ontem }).eq('id', p.id)
        falhou(error)
        await recarregar('pausas')
      },
      guardarItem: async (campos, id) => {
        const { error } = id
          ? await supabase.from('item').update(campos).eq('id', id)
          : await supabase.from('item').insert(campos)
        falhou(error)
        await recarregar('itens')
      },
      apagarItem: async (id) => {
        const { error } = await supabase.from('item').delete().eq('id', id)
        falhou(error)
        await recarregar('itens', 'conclusoes', 'subpassos', 'nfc')
      },
      adicionarSubpasso: async (itemId, texto) => {
        const ordem = (subpassos.data ?? []).filter((s) => s.item_id === itemId).length
        const { error } = await supabase
          .from('item_subpasso')
          .insert({ item_id: itemId, texto, ordem })
        falhou(error)
        await recarregar('subpassos')
      },
      marcarSubpasso: async (id, feito) => {
        const { error } = await supabase.from('item_subpasso').update({ feito }).eq('id', id)
        falhou(error)
        await recarregar('subpassos')
      },
      apagarSubpasso: async (id) => {
        const { error } = await supabase.from('item_subpasso').delete().eq('id', id)
        falhou(error)
        await recarregar('subpassos')
      },
      ligarModoBebe: async (inicio, fim) => {
        // Uma só pausa do Modo bebé: a nova substitui a anterior.
        const { error: e1 } = await supabase
          .from('pausa')
          .update({ ativa: false })
          .eq('tipo', 'bebe')
          .eq('ativa', true)
        falhou(e1)
        const { error } = await supabase.from('pausa').insert({ tipo: 'bebe', inicio, fim })
        falhou(error)
        await recarregar('pausas')
      },
      compras,
      calendarios,
      receitas,
      bebe,
      fotos,
      ferias,
      guardados,
      casa,
      nos,
      notificacoes,
      autocolantes,
    }
    // paraMotor depende só de chavePorId
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    qc,
    eu,
    nomes,
    chavePorId,
    itens.data,
    itens.isLoading,
    conclusoes.data,
    conclusoes.isLoading,
    pausas.data,
    subpassos.data,
    nfc.data,
    compras,
    calendarios,
    receitas,
    bebe,
    fotos,
    ferias,
    guardados,
    casa,
    nos,
    notificacoes,
    autocolantes,
  ])

  return <ContextoDados.Provider value={valor}>{children}</ContextoDados.Provider>
}
