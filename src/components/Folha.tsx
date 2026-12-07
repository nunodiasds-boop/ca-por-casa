import type { ReactNode } from 'react'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'

/** Folha que sobe do fundo do ecrã (Radix Dialog: foco preso, Esc fecha, leitor de ecrã). */
export function Folha({
  aberta,
  aoFechar,
  titulo,
  descricao,
  children,
}: {
  aberta: boolean
  aoFechar: () => void
  titulo: string
  descricao?: string
  children: ReactNode
}) {
  return (
    <Dialog.Root open={aberta} onOpenChange={(a) => !a && aoFechar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Content className="bg-bg fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] max-w-xl flex-col rounded-t-[22px] shadow-2xl outline-none">
          <div className="flex items-center gap-2 px-4 pt-3 pb-2">
            <Dialog.Title className="flex-1 text-xl font-extrabold tracking-tight">
              {titulo}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Fechar"
              className="text-muted hover:bg-soft flex size-11 items-center justify-center rounded-full"
            >
              <X className="size-6" aria-hidden />
            </Dialog.Close>
          </div>
          {descricao ? (
            <Dialog.Description className="text-muted px-4 text-sm">{descricao}</Dialog.Description>
          ) : (
            <Dialog.Description className="sr-only">{titulo}</Dialog.Description>
          )}
          <div className="overflow-y-auto px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+20px)]">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
