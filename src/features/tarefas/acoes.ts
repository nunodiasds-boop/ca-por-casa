import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import type { Item } from '@/core/dados/tipos'
import { ItemAlterado } from '@/core/tarefas/acoes'

const mensagemErro = (e: unknown) =>
  e instanceof ItemAlterado
    ? 'Já tinha sido tratada ou adiada. A lista foi atualizada.'
    : 'Não foi possível gravar. Verifica a ligação e tenta outra vez.'

/** Tratar (com aviso de 5 s e Desfazer) e adiar, iguais em Hoje, Tarefas e no detalhe. */
export function useAcoesTarefa() {
  const d = useDados()
  const { mostrar } = useAvisos()
  return {
    tratar: async (item: Item, origem?: 'app' | 'nfc') => {
      try {
        const c = await d.tratar(item, origem)
        mostrar(`${item.titulo}: tratado`, {
          rotulo: 'Desfazer',
          fazer: () => void d.desfazer(c.id).catch((e) => mostrar(mensagemErro(e))),
        })
      } catch (e) {
        mostrar(mensagemErro(e))
      }
    },
    adiar: async (item: Item, dias: number) => {
      try {
        await d.adiar(item, dias)
        mostrar(
          `${item.titulo}: adiada ${dias === 1 ? '1 dia' : dias === 7 ? '1 semana' : `${dias} dias`}`,
        )
      } catch (e) {
        mostrar(mensagemErro(e))
      }
    },
  }
}
