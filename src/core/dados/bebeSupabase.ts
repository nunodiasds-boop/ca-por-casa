import { useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase/cliente'
import { caminhoMiniatura } from '../fotos/fotos'
import type { Bebe } from './tipos'

const falhou = (error: { message: string } | null) => {
  if (error) throw new Error(error.message)
}

/** Registos do modo noite que se leem: 36 h para trás (a lista mostra 24 h) e os que decorrem. */
const HORAS_REGISTOS = 36

function useLeitura<T>(ativo: boolean, chave: string, fn: () => Promise<T>) {
  return useQuery({ queryKey: ['bebe', chave], enabled: ativo, queryFn: fn })
}

/** Bebé (secção 7.5): atividades, marcos, vacinas e o modo noite. */
export function useBebeSupabase(ativo: boolean, agregadoId: string | null): Bebe {
  const qc = useQueryClient()

  const agregado = useLeitura(ativo, 'agregado', async () => {
    const { data, error } = await supabase
      .from('agregado')
      .select('bebe_nascimento, bebe_nascido')
      .single()
    falhou(error)
    return data!
  })
  const atividades = useLeitura(ativo, 'atividades', async () => {
    const { data, error } = await supabase
      .from('bebe_atividade')
      .select('id, faixa, texto, experimentada_em, ordem')
      .order('ordem')
    falhou(error)
    return data!
  })
  const marcos = useLeitura(ativo, 'marcos', async () => {
    const { data, error } = await supabase
      .from('bebe_marco')
      .select('id, titulo, data, nota, foto_path')
      .order('data', { nullsFirst: false })
    falhou(error)
    return data!
  })
  const vacinas = useLeitura(ativo, 'vacinas', async () => {
    const { data, error } = await supabase
      .from('bebe_vacina')
      .select('id, nome, idade, feita_em, ordem')
      .order('ordem')
    falhou(error)
    return data!
  })
  const registos = useLeitura(ativo, 'registos', async () => {
    const desde = new Date(Date.now() - HORAS_REGISTOS * 3_600_000).toISOString()
    const { data, error } = await supabase
      .from('bebe_registo')
      .select('id, tipo, inicio, fim, nota')
      .or(`fim.is.null,inicio.gte.${desde}`)
      .order('inicio', { ascending: false })
    falhou(error)
    return data!
  })

  return useMemo<Bebe>(() => {
    const recarregar = (chave: string) => qc.invalidateQueries({ queryKey: ['bebe', chave] })
    const correr = async (
      chave: string,
      pedido: PromiseLike<{ error: { message: string } | null }>,
    ) => {
      const { error } = await pedido
      falhou(error)
      await recarregar(chave)
    }
    const agora = () => new Date().toISOString()
    return {
      nascimento: agregado.data?.bebe_nascimento ?? null,
      nascido: agregado.data?.bebe_nascido ?? false,
      atividades: atividades.data ?? [],
      marcos: marcos.data ?? [],
      vacinas: vacinas.data ?? [],
      registos: registos.data ?? [],
      aCarregar: atividades.isLoading || marcos.isLoading,
      experimentar: (id, data) =>
        correr(
          'atividades',
          supabase.from('bebe_atividade').update({ experimentada_em: data }).eq('id', id),
        ),
      adicionarAtividade: (faixa, texto) => {
        const ordem = (atividades.data ?? []).filter((a) => a.faixa === faixa).length + 1
        return correr('atividades', supabase.from('bebe_atividade').insert({ faixa, texto, ordem }))
      },
      apagarAtividade: (id) =>
        correr('atividades', supabase.from('bebe_atividade').delete().eq('id', id)),
      guardarMarco: (campos, id) =>
        correr(
          'marcos',
          id
            ? supabase.from('bebe_marco').update(campos).eq('id', id)
            : supabase.from('bebe_marco').insert(campos),
        ),
      apagarMarco: async (id) => {
        const foto = marcos.data?.find((m) => m.id === id)?.foto_path
        await correr('marcos', supabase.from('bebe_marco').delete().eq('id', id))
        if (foto) await supabase.storage.from('fotos').remove([foto, caminhoMiniatura(foto)])
      },
      definirNascimento: async (data) => {
        if (!agregadoId) return
        await correr(
          'agregado',
          supabase
            .from('agregado')
            .update({ bebe_nascimento: data, bebe_nascido: true })
            .eq('id', agregadoId),
        )
      },
      adicionarVacina: (nome, idade) => {
        const ordem = (vacinas.data ?? []).length + 1
        return correr('vacinas', supabase.from('bebe_vacina').insert({ nome, idade, ordem }))
      },
      marcarVacina: (id, data) =>
        correr('vacinas', supabase.from('bebe_vacina').update({ feita_em: data }).eq('id', id)),
      apagarVacina: (id) => correr('vacinas', supabase.from('bebe_vacina').delete().eq('id', id)),
      comecar: async (tipo) => {
        const inicio = agora()
        const { error } = await supabase
          .from('bebe_registo')
          .insert({ tipo, inicio, fim: tipo === 'fralda' ? inicio : null })
        // 23505: o outro telemóvel já começou este registo; basta mostrar o dele.
        if (error && !/duplicate|23505/i.test(error.message)) throw new Error(error.message)
        await recarregar('registos')
      },
      parar: (id) =>
        correr(
          'registos',
          supabase.from('bebe_registo').update({ fim: agora() }).eq('id', id).is('fim', null),
        ),
      apagarRegisto: (id) =>
        correr('registos', supabase.from('bebe_registo').delete().eq('id', id)),
    }
  }, [
    qc,
    agregadoId,
    agregado.data,
    atividades.data,
    atividades.isLoading,
    marcos.data,
    marcos.isLoading,
    vacinas.data,
    registos.data,
  ])
}
