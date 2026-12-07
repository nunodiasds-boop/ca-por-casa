import { Plus } from 'lucide-react'

/** Botão flutuante + (secção 3). A escrita livre (secção 6) chega no Dia 3. */
export function BotaoAdicionar() {
  return (
    <button
      type="button"
      aria-label="Adicionar"
      className="bg-acc text-on-acc fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+72px)] z-30 flex size-14 items-center justify-center rounded-full shadow-lg shadow-black/15 active:brightness-95"
    >
      <Plus className="size-7" strokeWidth={2.25} aria-hidden />
    </button>
  )
}
