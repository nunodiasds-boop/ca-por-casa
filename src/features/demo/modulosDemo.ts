import { useMemo } from 'react'
import { dataLocal, somarDias } from '@/core/recorrencia'
import { linhasACopiar, MALA_SUGERIDA } from '@/core/ferias/mala'
import { novoToken } from '@/core/nfc/nfc'
import type {
  Autocolantes,
  Casa,
  Ferias,
  Guardados,
  Nos,
  Notificacoes,
  Pausa,
} from '@/core/dados/tipos'
import { novoId, useDemo } from './store'
import { useDemo6 } from './storeDia6'

/** Pausas do Modo férias automático, calculadas a partir das viagens fictícias. */
export function pausasFerias(s: ReturnType<typeof useDemo6.getState>): Pausa[] {
  if (!s.feriasAutomatico) return []
  return s.viagens.flatMap((v) => {
    const fim = s.feriasFim[v.id] ?? v.fim
    if (fim < v.inicio) return []
    return [{ id: `ferias-${v.id}`, tipo: 'ferias' as const, inicio: v.inicio, fim, ativa: true }]
  })
}

/** "Desligar" uma pausa de férias: acaba ontem (como na app). */
export function desligarPausaFerias(p: Pausa, hoje: string) {
  const viagemId = p.id.replace(/^ferias-/, '')
  const ontem = somarDias(dataLocal(hoje), -1)
  useDemo6.getState().mudar((s) => ({ feriasFim: { ...s.feriasFim, [viagemId]: ontem } }))
}

/** Férias, Guardados, Casa, Nós, Notificações e NFC da demonstração. */
export function useModulosDemo() {
  const s = useDemo6()
  return useMemo(() => {
    const st = useDemo6.getState
    const mudar = st().mudar

    const ferias: Ferias = {
      viagens: [...s.viagens].sort((a, b) => a.inicio.localeCompare(b.inicio)),
      mala: s.mala,
      reservas: s.reservas,
      modelos: s.modelos,
      automatico: s.feriasAutomatico,
      aCarregar: false,
      definirAutomatico: async (ligado) => mudar({ feriasAutomatico: ligado, feriasFim: {} }),
      guardarViagem: async (campos, id) => {
        const novo = id ?? novoId()
        mudar((x) => ({
          viagens: id
            ? x.viagens.map((v) => (v.id === id ? { ...v, ...campos } : v))
            : [...x.viagens, { ...campos, id: novo }],
          feriasFim: Object.fromEntries(Object.entries(x.feriasFim).filter(([k]) => k !== novo)),
        }))
        return novo
      },
      apagarViagem: async (id) =>
        mudar((x) => ({
          viagens: x.viagens.filter((v) => v.id !== id),
          mala: x.mala.filter((m) => m.viagem_id !== id),
          reservas: x.reservas.filter((r) => r.viagem_id !== id),
        })),
      adicionarMala: async (viagemId, texto) =>
        mudar((x) => ({
          mala: [
            ...x.mala,
            {
              id: novoId(),
              viagem_id: viagemId,
              texto,
              feito: false,
              ordem: x.mala.filter((m) => m.viagem_id === viagemId).length,
            },
          ],
        })),
      marcarMala: async (id, feito) =>
        mudar((x) => ({ mala: x.mala.map((m) => (m.id === id ? { ...m, feito } : m)) })),
      apagarMala: async (id) => mudar((x) => ({ mala: x.mala.filter((m) => m.id !== id) })),
      copiarModelo: async (viagemId, modelo) =>
        mudar((x) => {
          let modelos = x.modelos
          let textos = modelos.filter((m) => m.modelo === modelo).map((m) => m.texto)
          if (!textos.length) {
            textos = MALA_SUGERIDA[modelo]
            modelos = [
              ...modelos,
              ...textos.map((texto, ordem) => ({ id: novoId(), modelo, texto, ordem })),
            ]
          }
          const naMala = x.mala.filter((m) => m.viagem_id === viagemId)
          const novas = linhasACopiar(
            textos,
            naMala.map((m) => m.texto),
          ).map((texto, i) => ({
            id: novoId(),
            viagem_id: viagemId,
            texto,
            feito: false,
            ordem: naMala.length + i,
          }))
          return { modelos, mala: [...x.mala, ...novas] }
        }),
      adicionarModelo: async (modelo, texto) =>
        mudar((x) => ({
          modelos: [
            ...x.modelos,
            {
              id: novoId(),
              modelo,
              texto,
              ordem: x.modelos.filter((m) => m.modelo === modelo).length,
            },
          ],
        })),
      apagarModelo: async (id) => mudar((x) => ({ modelos: x.modelos.filter((m) => m.id !== id) })),
      guardarReserva: async (campos, id) =>
        mudar((x) => ({
          reservas: id
            ? x.reservas.map((r) => (r.id === id ? { ...r, ...campos } : r))
            : [...x.reservas, { ...campos, id: novoId() }],
        })),
      apagarReserva: async (id) =>
        mudar((x) => ({ reservas: x.reservas.filter((r) => r.id !== id) })),
    }

    const guardados: Guardados = {
      lista: [...s.guardados].sort((a, b) => b.criado_em.localeCompare(a.criado_em)),
      aCarregar: false,
      guardar: async (campos, id) => {
        const novo = id ?? novoId()
        mudar((x) => ({
          guardados: id
            ? x.guardados.map((g) => (g.id === id ? { ...g, ...campos } : g))
            : [...x.guardados, { ...campos, id: novo, criado_em: new Date().toISOString() }],
        }))
        return novo
      },
      apagar: async (id) => mudar((x) => ({ guardados: x.guardados.filter((g) => g.id !== id) })),
      // Sem rede para fora: uma pré-visualização fictícia a partir do endereço.
      preview: async (url) => {
        try {
          const u = new URL(url)
          const ultimo = u.pathname.split('/').filter(Boolean).at(-1) ?? ''
          const titulo = decodeURIComponent(ultimo).replace(/[-_]+/g, ' ').trim()
          return {
            titulo: titulo ? titulo[0]!.toUpperCase() + titulo.slice(1) : u.hostname,
            imagem: null,
            descricao: 'Pré-visualização fictícia (demonstração).',
            site: u.hostname.replace(/^www\./, ''),
          }
        } catch {
          return null
        }
      },
    }

    const casa: Casa = {
      lista: [...s.casa].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt')),
      aCarregar: false,
      guardar: async (campos, id) =>
        mudar((x) => ({
          casa: id
            ? x.casa.map((c) => (c.id === id ? { ...c, ...campos } : c))
            : [...x.casa, { ...campos, id: novoId() }],
        })),
      apagar: async (id) => mudar((x) => ({ casa: x.casa.filter((c) => c.id !== id) })),
    }

    const nos: Nos = {
      lista: [...s.nos].sort((a, b) => b.criado_em.localeCompare(a.criado_em)),
      aCarregar: false,
      guardar: async (campos, id) =>
        mudar((x) => ({
          nos: id
            ? x.nos.map((n) => (n.id === id ? { ...n, ...campos } : n))
            : [
                ...x.nos,
                { ...campos, id: novoId(), feito: false, criado_em: new Date().toISOString() },
              ],
        })),
      marcar: async (id, feito) =>
        mudar((x) => ({ nos: x.nos.map((n) => (n.id === id ? { ...n, feito } : n)) })),
      apagar: async (id) => mudar((x) => ({ nos: x.nos.filter((n) => n.id !== id) })),
    }

    const notificacoes: Notificacoes = {
      preferencias: s.notificacoes,
      estado: s.push,
      definir: async (chave, ligado) =>
        mudar((x) => ({ notificacoes: { ...x.notificacoes, [chave]: ligado } })),
      ativar: async () => mudar({ push: 'ligada' }),
      desativar: async () => mudar({ push: 'desligada' }),
      testar: async () => true,
    }

    const autocolantes: Autocolantes = {
      token: s.token,
      gerarToken: async () => {
        mudar({ token: { id: novoId(), criado_em: new Date().toISOString() } })
        return novoToken()
      },
      revogarToken: async () => mudar({ token: null }),
      guardar: async (campos, id) => {
        useDemo.setState((x) => ({
          nfc: id
            ? x.nfc.map((n) => (n.id === id ? { ...n, ...campos } : n))
            : [...x.nfc, { ...campos, id: novoId() }],
        }))
      },
      apagar: async (id) => {
        useDemo.setState((x) => ({ nfc: x.nfc.filter((n) => n.id !== id) }))
      },
    }

    return { ferias, guardados, casa, nos, notificacoes, autocolantes, pausas: pausasFerias(s) }
  }, [s])
}
