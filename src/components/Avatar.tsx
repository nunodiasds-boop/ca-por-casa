import { cn } from '@/lib/utils'

export type QuemAvatar = 'nuno' | 'rita' | 'ambos'

const ESTILO: Record<QuemAvatar, { texto: string; classes: string; nome: string }> = {
  nuno: { texto: 'N', classes: 'bg-acc text-on-acc', nome: 'Nuno' },
  rita: { texto: 'R', classes: 'bg-soft text-acc', nome: 'Rita' },
  ambos: { texto: 'N+R', classes: 'bg-surf text-ink border border-line', nome: 'Nuno e Rita' },
}

/** Avatares da secção 12: Nuno = acc/onAcc; Rita = soft/acc; Ambos ou Qualquer um = surf. */
export function Avatar({
  quem,
  tamanho = 32,
  className,
}: {
  quem: QuemAvatar
  tamanho?: number
  className?: string
}) {
  const e = ESTILO[quem]
  return (
    <span
      role="img"
      aria-label={e.nome}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold',
        e.classes,
        className,
      )}
      style={{
        width: tamanho,
        height: tamanho,
        fontSize: quem === 'ambos' ? tamanho * 0.32 : tamanho * 0.42,
      }}
    >
      {e.texto}
    </span>
  )
}
