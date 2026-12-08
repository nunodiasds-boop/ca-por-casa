import { useState } from 'react'
import { Bell, BellOff, Send } from 'lucide-react'
import { Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import type { EstadoPush } from '@/core/dados/tipos'
import type { PreferenciasNotificacoes } from '@/core/notificacoes/resumos'
import { Interruptor } from '@/features/tarefas/FormularioTarefa'

const TIPOS: { chave: keyof PreferenciasNotificacoes; rotulo: string; descricao: string }[] = [
  {
    chave: 'resumo_dia',
    rotulo: 'Resumo do dia',
    descricao: 'Às 8h: o que é para hoje para ti e o que é de qualquer um.',
  },
  { chave: 'contas_no_dia', rotulo: 'Contas no dia', descricao: 'No dia em que vencem, às 8h.' },
  { chave: 'resumo_semana', rotulo: 'Resumo da semana', descricao: 'Domingo às 21h.' },
  {
    chave: 'outro_tratou',
    rotulo: 'Quando o outro trata de algo meu',
    descricao: 'Para saberes que já não precisas de o fazer.',
  },
]

const TEXTO_ESTADO: Record<EstadoPush, string> = {
  'a-verificar': 'A verificar este telemóvel…',
  'sem-suporte': 'Este browser não recebe notificações. No iPhone, usa a app instalada.',
  'por-instalar':
    'No iPhone, as notificações só funcionam com a app no ecrã principal: no Safari, Partilhar › Adicionar ao ecrã principal, e depois abre a app pelo ícone.',
  'sem-chave': 'Falta configurar a chave VAPID (VITE_VAPID_PUBLIC_KEY).',
  negada:
    'As notificações foram recusadas. Para voltar a permitir: Definições do iPhone › Notificações › Cá por Casa › Permitir notificações.',
  desligada: 'Desligadas neste telemóvel.',
  ligada: 'Ligadas neste telemóvel.',
}

/** Definições › Notificações (secção 9): este telemóvel e as 4 notificações de cada pessoa. */
export function Notificacoes() {
  const { notificacoes: n } = useDados()
  const { mostrar } = useAvisos()
  const [aTratar, setATratar] = useState(false)

  const correr = async (fn: () => Promise<void>, ok: string) => {
    setATratar(true)
    try {
      await fn()
      mostrar(ok)
    } catch (e) {
      mostrar(e instanceof Error && e.message ? e.message : 'Não foi possível. Tenta outra vez.')
    } finally {
      setATratar(false)
    }
  }

  return (
    <Seccao titulo="Notificações">
      <div className="rounded-cartao border-line bg-surf border p-4">
        <p className="text-sm" role="status">
          {TEXTO_ESTADO[n.estado]}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {n.estado === 'desligada' && (
            <Button
              disabled={aTratar}
              onClick={() => void correr(n.ativar, 'Notificações ligadas neste telemóvel')}
            >
              <Bell aria-hidden />
              Ligar neste telemóvel
            </Button>
          )}
          {n.estado === 'ligada' && (
            <>
              <Button
                size="sm"
                variant="suave"
                disabled={aTratar}
                onClick={() =>
                  void correr(async () => {
                    if (!(await n.testar())) throw new Error('A notificação de teste não saiu.')
                  }, 'Notificação de teste enviada')
                }
              >
                <Send aria-hidden />
                Enviar teste
              </Button>
              <Button
                size="sm"
                variant="contorno"
                disabled={aTratar}
                onClick={() => void correr(n.desativar, 'Notificações desligadas neste telemóvel')}
              >
                <BellOff aria-hidden />
                Desligar
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="rounded-cartao border-line bg-surf divide-line mt-3 divide-y border px-4">
        {TIPOS.map((t) => (
          <div key={t.chave} className="py-1">
            <Interruptor
              rotulo={t.rotulo}
              descricao={t.descricao}
              ativo={n.preferencias[t.chave]}
              aoMudar={(v) =>
                void n.definir(t.chave, v).catch(() => mostrar('Não foi possível gravar.'))
              }
            />
          </div>
        ))}
      </div>
    </Seccao>
  )
}
