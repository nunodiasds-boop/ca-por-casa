import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase/cliente'
import { NOTIFICACOES_POR_DEFEITO, type PreferenciasNotificacoes } from '../notificacoes/resumos'
import type { Json } from '../supabase/database.types'
import type { EstadoPush, Notificacoes } from './tipos'

const CHAVE_VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY

const deB64url = (s: string) => {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

const ehIos = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const instalada = () =>
  window.matchMedia?.('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

/** O service worker (só existe na build de produção / app instalada). */
async function registo(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null
  const r = await navigator.serviceWorker.getRegistration()
  if (!r) return null
  return navigator.serviceWorker.ready
}

/** Estado do Web Push neste telemóvel (secção 9: no iPhone só com a app no ecrã principal). */
export async function estadoPush(): Promise<EstadoPush> {
  const temApi = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
  if (!temApi) return ehIos() && !instalada() ? 'por-instalar' : 'sem-suporte'
  if (!CHAVE_VAPID) return 'sem-chave'
  if (Notification.permission === 'denied') return 'negada'
  const r = await registo()
  if (!r) return 'sem-suporte'
  return (await r.pushManager.getSubscription()) ? 'ligada' : 'desligada'
}

/** Notificações (secção 9): preferências por pessoa e registo deste telemóvel. */
export function useNotificacoesSupabase(ativo: boolean, pessoaId: string | null): Notificacoes {
  const qc = useQueryClient()
  const [estado, setEstado] = useState<EstadoPush>('a-verificar')
  const atualizarEstado = useCallback(() => {
    void estadoPush()
      .then(setEstado)
      .catch(() => setEstado('sem-suporte'))
  }, [])
  useEffect(atualizarEstado, [atualizarEstado])

  const prefs = useQuery({
    queryKey: ['preferencia', 'notificacoes'],
    enabled: ativo && !!pessoaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('preferencia')
        .select('notificacoes_json')
        .eq('pessoa_id', pessoaId!)
        .maybeSingle()
      if (error) throw new Error(error.message)
      return {
        ...NOTIFICACOES_POR_DEFEITO,
        ...((data?.notificacoes_json as Partial<PreferenciasNotificacoes> | null) ?? {}),
      }
    },
  })

  return useMemo<Notificacoes>(() => {
    const preferencias = prefs.data ?? NOTIFICACOES_POR_DEFEITO
    return {
      preferencias,
      estado,
      definir: async (chave, ligado) => {
        if (!pessoaId) return
        const novo = { ...preferencias, [chave]: ligado }
        qc.setQueryData(['preferencia', 'notificacoes'], novo)
        const { error } = await supabase
          .from('preferencia')
          .update({ notificacoes_json: novo as unknown as NonNullable<Json> })
          .eq('pessoa_id', pessoaId)
        if (error) {
          await qc.invalidateQueries({ queryKey: ['preferencia', 'notificacoes'] })
          throw new Error(error.message)
        }
      },
      ativar: async () => {
        if (!pessoaId || !CHAVE_VAPID) return
        // Tem de ser chamado a partir de um toque (exigência do iPhone).
        const permissao = await Notification.requestPermission()
        if (permissao !== 'granted') {
          atualizarEstado()
          throw new Error('Sem autorização para notificações')
        }
        const r = await registo()
        if (!r) throw new Error('Só funciona na app instalada')
        const sub =
          (await r.pushManager.getSubscription()) ??
          (await r.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: deB64url(CHAVE_VAPID),
          }))
        const { endpoint, keys } = sub.toJSON()
        const { error } = await supabase
          .from('push_subscricao')
          .upsert(
            { pessoa_id: pessoaId, endpoint: endpoint!, chaves: keys as NonNullable<Json> },
            { onConflict: 'endpoint' },
          )
        if (error) throw new Error(error.message)
        atualizarEstado()
      },
      desativar: async () => {
        const r = await registo()
        const sub = await r?.pushManager.getSubscription()
        if (sub) {
          await supabase.from('push_subscricao').delete().eq('endpoint', sub.endpoint)
          await sub.unsubscribe()
        }
        atualizarEstado()
      },
      testar: async () => {
        const { data, error } = await supabase.functions.invoke<{ ok: boolean }>('notificacoes', {
          body: { acao: 'teste' },
        })
        return !error && !!data?.ok
      },
    }
  }, [prefs.data, estado, pessoaId, qc, atualizarEstado])
}
