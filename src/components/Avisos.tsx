import { useEffect } from 'react'
import { Undo2 } from 'lucide-react'
import { Button } from './ui/button'
import { useAvisos } from './avisos'

/** Aviso no fundo do ecrã, 5 s (secção 4: "Tratado" com Desfazer). */
export function Avisos() {
  const { aviso, fechar } = useAvisos()
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => fechar(aviso.id), 5000)
    return () => clearTimeout(t)
  }, [aviso, fechar])
  if (!aviso) return null
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-ink text-bg fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+140px)] z-[60] mx-auto flex max-w-md items-center gap-3 rounded-2xl p-2 pl-4 shadow-lg"
    >
      <p className="min-h-toque flex flex-1 items-center text-sm font-semibold">{aviso.texto}</p>
      {aviso.acao && (
        <Button
          size="sm"
          variant="suave"
          onClick={() => {
            aviso.acao!.fazer()
            fechar(aviso.id)
          }}
        >
          <Undo2 aria-hidden />
          {aviso.acao.rotulo}
        </Button>
      )}
    </div>
  )
}
