import { useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase/cliente'
import { caminhoMiniatura } from '../fotos/fotos'
import { hashToken, novoToken } from '../nfc/nfc'
import { linhasACopiar, MALA_SUGERIDA } from '../ferias/mala'
import type { Preview } from '../guardados/preview'
import type { Json } from '../supabase/database.types'
import type {
  Autocolantes,
  Casa,
  DadosCasa,
  Ferias,
  Guardado,
  Guardados,
  Nos,
  RegistoCasa,
} from './tipos'

const falhou = (error: { message: string } | null) => {
  if (error) throw new Error(error.message)
}

type Pedido = PromiseLike<{ error: { message: string } | null }>

/** Corre o pedido e volta a ler as consultas indicadas. */
function useCorrer() {
  const qc = useQueryClient()
  return useMemo(
    () => async (chaves: string[][], pedido: Pedido) => {
      const { error } = await pedido
      falhou(error)
      await Promise.all(chaves.map((k) => qc.invalidateQueries({ queryKey: k })))
    },
    [qc],
  )
}

const removerFoto = async (caminho: string | null | undefined) => {
  if (caminho) await supabase.storage.from('fotos').remove([caminho, caminhoMiniatura(caminho)])
}

// ---------------------------------------------------------------------------
// Férias (7.6)
// ---------------------------------------------------------------------------
export function useFeriasSupabase(ativo: boolean, agregadoId: string | null): Ferias {
  const correr = useCorrer()
  const qc = useQueryClient()
  const ler = <T>(chave: string, fn: () => Promise<T>) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useQuery({ queryKey: ['ferias', chave], enabled: ativo, queryFn: fn })

  const viagens = ler('viagens', async () => {
    const { data, error } = await supabase
      .from('viagem')
      .select('id, destino, inicio, fim, notas')
      .order('inicio')
    falhou(error)
    return data!
  })
  const mala = ler('mala', async () => {
    const { data, error } = await supabase
      .from('viagem_mala')
      .select('id, viagem_id, texto, feito, ordem')
      .order('ordem')
    falhou(error)
    return data!
  })
  const reservas = ler('reservas', async () => {
    const { data, error } = await supabase
      .from('viagem_reserva')
      .select('id, viagem_id, texto, link, ficheiro_path')
      .order('criado_em')
    falhou(error)
    return data!
  })
  const modelos = ler('modelos', async () => {
    const { data, error } = await supabase
      .from('mala_modelo_item')
      .select('id, modelo, texto, ordem')
      .order('ordem')
    falhou(error)
    return data!
  })
  const automatico = ler('automatico', async () => {
    const { data, error } = await supabase.from('agregado').select('ferias_automatico').single()
    falhou(error)
    return data!.ferias_automatico
  })

  return useMemo<Ferias>(() => {
    const K = (c: string) => ['ferias', c]
    // As pausas automáticas mudam no servidor (gatilho) quando as viagens mudam.
    const comPausas = (c: string) => [K(c), ['pausas']]
    return {
      viagens: viagens.data ?? [],
      mala: mala.data ?? [],
      reservas: reservas.data ?? [],
      modelos: modelos.data ?? [],
      automatico: automatico.data ?? false,
      aCarregar: viagens.isLoading,
      definirAutomatico: async (ligado) => {
        if (!agregadoId) return
        await correr(
          comPausas('automatico'),
          supabase.from('agregado').update({ ferias_automatico: ligado }).eq('id', agregadoId),
        )
      },
      guardarViagem: async (campos, id) => {
        if (id) {
          await correr(comPausas('viagens'), supabase.from('viagem').update(campos).eq('id', id))
          return id
        }
        const { data, error } = await supabase.from('viagem').insert(campos).select('id').single()
        falhou(error)
        await Promise.all(comPausas('viagens').map((k) => qc.invalidateQueries({ queryKey: k })))
        return data!.id
      },
      apagarViagem: async (id) => {
        const fotos = (reservas.data ?? []).filter((r) => r.viagem_id === id)
        await correr(
          [...comPausas('viagens'), K('mala'), K('reservas')],
          supabase.from('viagem').delete().eq('id', id),
        )
        for (const r of fotos) await removerFoto(r.ficheiro_path)
      },
      adicionarMala: (viagemId, texto) => {
        const ordem = (mala.data ?? []).filter((m) => m.viagem_id === viagemId).length
        return correr(
          [K('mala')],
          supabase.from('viagem_mala').insert({ viagem_id: viagemId, texto, ordem }),
        )
      },
      marcarMala: (id, feito) =>
        correr([K('mala')], supabase.from('viagem_mala').update({ feito }).eq('id', id)),
      apagarMala: (id) => correr([K('mala')], supabase.from('viagem_mala').delete().eq('id', id)),
      copiarModelo: async (viagemId, modelo) => {
        let textos = (modelos.data ?? []).filter((m) => m.modelo === modelo).map((m) => m.texto)
        if (!textos.length) {
          // Primeira vez: o modelo começa com a lista sugerida (depois edita-se em Modelos).
          textos = MALA_SUGERIDA[modelo]
          await correr(
            [K('modelos')],
            supabase
              .from('mala_modelo_item')
              .insert(textos.map((texto, ordem) => ({ modelo, texto, ordem }))),
          )
        }
        const naMala = (mala.data ?? []).filter((m) => m.viagem_id === viagemId)
        const novas = linhasACopiar(
          textos,
          naMala.map((m) => m.texto),
        )
        if (!novas.length) return
        await correr(
          [K('mala')],
          supabase
            .from('viagem_mala')
            .insert(
              novas.map((texto, i) => ({ viagem_id: viagemId, texto, ordem: naMala.length + i })),
            ),
        )
      },
      adicionarModelo: (modelo, texto) => {
        const ordem = (modelos.data ?? []).filter((m) => m.modelo === modelo).length
        return correr(
          [K('modelos')],
          supabase.from('mala_modelo_item').insert({ modelo, texto, ordem }),
        )
      },
      apagarModelo: (id) =>
        correr([K('modelos')], supabase.from('mala_modelo_item').delete().eq('id', id)),
      guardarReserva: (campos, id) =>
        correr(
          [K('reservas')],
          id
            ? supabase.from('viagem_reserva').update(campos).eq('id', id)
            : supabase.from('viagem_reserva').insert(campos),
        ),
      apagarReserva: async (id) => {
        const foto = reservas.data?.find((r) => r.id === id)?.ficheiro_path
        await correr([K('reservas')], supabase.from('viagem_reserva').delete().eq('id', id))
        await removerFoto(foto)
      },
    }
  }, [
    correr,
    qc,
    agregadoId,
    viagens.data,
    viagens.isLoading,
    mala.data,
    reservas.data,
    modelos.data,
    automatico.data,
  ])
}

// ---------------------------------------------------------------------------
// Guardados (7.7)
// ---------------------------------------------------------------------------
export function useGuardadosSupabase(ativo: boolean): Guardados {
  const correr = useCorrer()
  const qc = useQueryClient()
  const consulta = useQuery({
    queryKey: ['guardados'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guardado')
        .select('id, tipo, titulo, url, preview_json, etiquetas, para_quem, criado_em')
        .order('criado_em', { ascending: false })
      falhou(error)
      return data! as unknown as Guardado[]
    },
  })
  return useMemo<Guardados>(
    () => ({
      lista: consulta.data ?? [],
      aCarregar: consulta.isLoading,
      guardar: async ({ preview_json, ...campos }, id) => {
        const linha = { ...campos, preview_json: preview_json as unknown as Json }
        if (id) {
          await correr([['guardados']], supabase.from('guardado').update(linha).eq('id', id))
          return id
        }
        const { data, error } = await supabase.from('guardado').insert(linha).select('id').single()
        falhou(error)
        await qc.invalidateQueries({ queryKey: ['guardados'] })
        return data!.id
      },
      apagar: (id) => correr([['guardados']], supabase.from('guardado').delete().eq('id', id)),
      preview: async (url) => {
        const { data, error } = await supabase.functions.invoke<Preview & { erro?: string }>(
          'preview-link',
          { body: { url } },
        )
        if (error || !data || data.erro) return null
        return data
      },
    }),
    [correr, qc, consulta.data, consulta.isLoading],
  )
}

// ---------------------------------------------------------------------------
// Casa (7.8)
// ---------------------------------------------------------------------------
export function useCasaSupabase(ativo: boolean): Casa {
  const correr = useCorrer()
  const consulta = useQuery({
    queryKey: ['casa'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('casa_registo')
        .select('id, tipo, titulo, dados_json, fim_garantia, ficheiro_path')
        .order('titulo')
      falhou(error)
      return data! as unknown as RegistoCasa[]
    },
  })
  return useMemo<Casa>(
    () => ({
      lista: consulta.data ?? [],
      aCarregar: consulta.isLoading,
      guardar: (campos, id) => {
        const linha = { ...campos, dados_json: campos.dados_json as DadosCasa as NonNullable<Json> }
        return correr(
          [['casa']],
          id
            ? supabase.from('casa_registo').update(linha).eq('id', id)
            : supabase.from('casa_registo').insert(linha),
        )
      },
      apagar: async (id) => {
        const foto = consulta.data?.find((r) => r.id === id)?.ficheiro_path
        await correr([['casa']], supabase.from('casa_registo').delete().eq('id', id))
        await removerFoto(foto)
      },
    }),
    [correr, consulta.data, consulta.isLoading],
  )
}

// ---------------------------------------------------------------------------
// Nós (7.9)
// ---------------------------------------------------------------------------
export function useNosSupabase(ativo: boolean): Nos {
  const correr = useCorrer()
  const consulta = useQuery({
    queryKey: ['nos'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('nos_registo')
        .select('id, tipo, texto, data, feito, criado_em')
        .order('criado_em', { ascending: false })
      falhou(error)
      return data!
    },
  })
  return useMemo<Nos>(
    () => ({
      lista: consulta.data ?? [],
      aCarregar: consulta.isLoading,
      guardar: (campos, id) =>
        correr(
          [['nos']],
          id
            ? supabase.from('nos_registo').update(campos).eq('id', id)
            : supabase.from('nos_registo').insert(campos),
        ),
      marcar: (id, feito) =>
        correr([['nos']], supabase.from('nos_registo').update({ feito }).eq('id', id)),
      apagar: (id) => correr([['nos']], supabase.from('nos_registo').delete().eq('id', id)),
    }),
    [correr, consulta.data, consulta.isLoading],
  )
}

// ---------------------------------------------------------------------------
// Autocolantes NFC e token pessoal (secção 11)
// ---------------------------------------------------------------------------
export function useAutocolantesSupabase(ativo: boolean, pessoaId: string | null): Autocolantes {
  const correr = useCorrer()
  const token = useQuery({
    queryKey: ['nfc-token'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('nfc_token')
        .select('id, criado_em')
        .eq('revogado', false)
        .maybeSingle()
      falhou(error)
      return data
    },
  })
  return useMemo<Autocolantes>(() => {
    const revogar = () =>
      correr(
        [['nfc-token']],
        supabase.from('nfc_token').update({ revogado: true }).eq('revogado', false),
      )
    return {
      token: token.data ?? null,
      gerarToken: async () => {
        if (!pessoaId) throw new Error('Sem sessão')
        await revogar()
        const novo = novoToken()
        await correr(
          [['nfc-token']],
          supabase.from('nfc_token').insert({ pessoa_id: pessoaId, hash: await hashToken(novo) }),
        )
        return novo
      },
      revogarToken: revogar,
      guardar: (campos, id) =>
        correr(
          [['nfc']],
          id
            ? supabase.from('nfc_tag').update(campos).eq('id', id)
            : supabase.from('nfc_tag').insert(campos),
        ),
      apagar: (id) => correr([['nfc']], supabase.from('nfc_tag').delete().eq('id', id)),
    }
  }, [correr, pessoaId, token.data])
}
