import { LoaderCircle } from 'lucide-react'

export function Carregar() {
  return (
    <div
      className="text-muted flex min-h-dvh items-center justify-center"
      role="status"
      aria-label="A carregar"
    >
      <LoaderCircle className="size-7 animate-spin" aria-hidden />
    </div>
  )
}
