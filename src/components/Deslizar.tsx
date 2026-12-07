import { useRef, useState, type ReactNode } from 'react'
import { Check, ChevronsRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const LIMIAR = 96

/**
 * Gestos da secção 4: deslizar para a direita = Tratado; para a esquerda = Adiar 1 dia.
 * Só reage a movimentos claramente horizontais, para não atrapalhar o scroll.
 */
export function Deslizar({
  children,
  aDireita,
  aEsquerda,
  className,
}: {
  children: ReactNode
  aDireita: () => void
  aEsquerda: () => void
  className?: string
}) {
  const [dx, setDx] = useState(0)
  const inicio = useRef<{ x: number; y: number; horizontal: boolean | null } | null>(null)

  const largar = () => {
    if (dx >= LIMIAR) aDireita()
    else if (dx <= -LIMIAR) aEsquerda()
    inicio.current = null
    setDx(0)
  }

  return (
    <div className={cn('rounded-cartao relative overflow-hidden', className)}>
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 flex items-center px-5 text-sm font-bold',
          dx > 0 ? 'bg-acc text-on-acc justify-start' : 'bg-soft text-acc justify-end',
          dx === 0 && 'invisible',
        )}
      >
        {dx > 0 ? (
          <span className="flex items-center gap-2">
            <Check className="size-5" /> Tratado
          </span>
        ) : (
          <span className="flex items-center gap-2">
            Adiar 1 dia <ChevronsRight className="size-5" />
          </span>
        )}
      </div>
      <div
        className={cn('relative touch-pan-y select-none', dx === 0 && 'transition-transform')}
        style={{ transform: `translateX(${dx}px)` }}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return
          inicio.current = { x: e.clientX, y: e.clientY, horizontal: null }
        }}
        onPointerMove={(e) => {
          const i = inicio.current
          if (!i) return
          const mx = e.clientX - i.x
          const my = e.clientY - i.y
          if (i.horizontal === null && Math.abs(mx) + Math.abs(my) > 10) {
            i.horizontal = Math.abs(mx) > Math.abs(my) * 1.5
            if (i.horizontal) e.currentTarget.setPointerCapture(e.pointerId)
          }
          if (i.horizontal) setDx(Math.max(-160, Math.min(160, mx)))
        }}
        onPointerUp={largar}
        onPointerCancel={() => {
          inicio.current = null
          setDx(0)
        }}
      >
        {children}
      </div>
    </div>
  )
}
