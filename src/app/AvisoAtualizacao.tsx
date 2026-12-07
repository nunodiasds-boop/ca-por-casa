import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/components/ui/button'

/** Regista o service worker e avisa quando há uma versão nova. */
export function AvisoAtualizacao() {
  const {
    needRefresh: [haNova, setHaNova],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registo) {
      // Procura atualizações de hora a hora enquanto a app está aberta.
      if (registo) setInterval(() => registo.update(), 60 * 60 * 1000)
    },
  })

  if (!haNova) return null
  return (
    <div
      role="status"
      className="rounded-cartao border-line bg-surf fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+140px)] z-40 mx-auto flex max-w-md items-center gap-3 border p-3 pl-4 shadow-lg"
    >
      <p className="flex-1 text-sm font-medium">Há uma versão nova.</p>
      <Button variant="fantasma" size="sm" onClick={() => setHaNova(false)}>
        Depois
      </Button>
      <Button size="sm" onClick={() => updateServiceWorker(true)}>
        Atualizar
      </Button>
    </div>
  )
}
