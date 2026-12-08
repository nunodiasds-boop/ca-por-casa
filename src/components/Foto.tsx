import { useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Camera, ImageOff, Loader2, Trash2 } from 'lucide-react'
import { useDados } from '@/core/dados/contexto'
import type { ModuloFoto } from '@/core/fotos/fotos'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Fotografia guardada no bucket privado, por URL assinado (miniatura nas listas). */
export function FotoGuardada({
  caminho,
  miniatura = false,
  alt,
  className,
}: {
  caminho: string
  miniatura?: boolean
  alt: string
  className?: string
}) {
  const { fotos } = useDados()
  const url = useQuery({
    queryKey: ['foto', caminho, miniatura],
    queryFn: () => fotos.url(caminho, miniatura),
    // O URL assinado vale 1 hora; pede-se outro antes de expirar.
    staleTime: 50 * 60_000,
    gcTime: 55 * 60_000,
    retry: 1,
  })
  if (!url.data)
    return (
      <div
        role="img"
        aria-label={url.isError ? `${alt} (não foi possível abrir)` : alt}
        className={cn('bg-soft text-muted flex items-center justify-center', className)}
      >
        {url.isError && <ImageOff className="size-6" aria-hidden />}
      </div>
    )
  return <img src={url.data} alt={alt} loading="lazy" className={cn('object-cover', className)} />
}

/**
 * Tirar fotografia (secção 10): abre a câmara; a imagem é reduzida no telemóvel e só a versão
 * leve é enviada. O original não sai do telemóvel e a app não grava cópia na galeria.
 */
export function CampoFoto({
  modulo,
  caminho,
  aoMudar,
  alt,
}: {
  modulo: ModuloFoto
  caminho: string | null
  aoMudar: (caminho: string | null) => void
  alt: string
}) {
  const { fotos } = useDados()
  const entrada = useRef<HTMLInputElement>(null)
  const [aEnviar, setAEnviar] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const escolhida = async (ficheiro: File | undefined) => {
    if (!ficheiro) return
    setErro(null)
    setAEnviar(true)
    try {
      aoMudar(await fotos.enviar(modulo, ficheiro))
    } catch {
      setErro('Não foi possível guardar a fotografia. Tenta outra vez.')
    } finally {
      setAEnviar(false)
      if (entrada.current) entrada.current.value = ''
    }
  }

  return (
    <div>
      <input
        ref={entrada}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => void escolhida(e.target.files?.[0])}
      />
      {caminho ? (
        <div className="flex items-center gap-3">
          <FotoGuardada
            caminho={caminho}
            miniatura
            alt={alt}
            className="size-20 shrink-0 rounded-2xl"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="contorno"
              disabled={aEnviar}
              onClick={() => entrada.current?.click()}
            >
              {aEnviar ? <Loader2 className="animate-spin" aria-hidden /> : <Camera aria-hidden />}
              Trocar
            </Button>
            <Button type="button" size="sm" variant="fantasma" onClick={() => aoMudar(null)}>
              <Trash2 aria-hidden />
              Tirar
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="contorno"
          disabled={aEnviar}
          onClick={() => entrada.current?.click()}
        >
          {aEnviar ? <Loader2 className="animate-spin" aria-hidden /> : <Camera aria-hidden />}
          {aEnviar ? 'A preparar…' : 'Tirar fotografia'}
        </Button>
      )}
      {erro && (
        <p role="alert" className="text-warn mt-2 text-sm font-semibold">
          {erro}
        </p>
      )}
    </div>
  )
}
