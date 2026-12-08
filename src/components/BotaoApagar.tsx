import { useState } from 'react'
import { Check, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'

/** Apagar em dois toques ("Apagar" → "Apagar mesmo"), sem diálogos do browser. */
export function BotaoApagar({
  aoApagar,
  aviso,
}: {
  aoApagar: () => Promise<void>
  /** Texto do aviso depois de apagar (ex.: "Açores: apagada"). */
  aviso: string
}) {
  const { mostrar } = useAvisos()
  const [confirmar, setConfirmar] = useState(false)
  return confirmar ? (
    <Button
      variant="aviso"
      onClick={async () => {
        try {
          await aoApagar()
          mostrar(aviso)
        } catch {
          mostrar('Não foi possível apagar. Verifica a ligação.')
        }
      }}
    >
      <Trash2 aria-hidden />
      Apagar mesmo
    </Button>
  ) : (
    <Button variant="fantasma" onClick={() => setConfirmar(true)}>
      <Trash2 aria-hidden />
      Apagar
    </Button>
  )
}

/** Caixa de verificação redonda com alvo de 44 px (listas da mala e de conversas). */
export function Verificar({
  feito,
  rotulo,
  aoMudar,
}: {
  feito: boolean
  rotulo: string
  aoMudar: (feito: boolean) => void
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={feito}
      aria-label={rotulo}
      onClick={() => aoMudar(!feito)}
      className="min-h-toque min-w-toque -ml-2 flex shrink-0 items-center justify-center"
    >
      <span
        className={
          feito
            ? 'bg-acc border-acc text-on-acc flex size-6 items-center justify-center rounded-full border-2'
            : 'border-muted size-6 rounded-full border-2'
        }
      >
        {feito && <Check className="size-4" strokeWidth={3} aria-hidden />}
      </span>
    </button>
  )
}
