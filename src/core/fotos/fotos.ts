/**
 * Fotografias (secção 10): só versões leves geradas no telemóvel, nunca o original.
 * - grande: no máximo 1600 px no lado maior, WebP qualidade 0,8 (~250 KB)
 * - miniatura: 400 px, WebP (~30 KB)
 * Caminho no bucket privado "fotos": agregado_id/modulo/uuid.webp (miniatura: uuid.min.webp).
 */

export const LADO_GRANDE = 1600
export const LADO_MINIATURA = 400
export const QUALIDADE = 0.8
export const TIPO = 'image/webp'

export type ModuloFoto = 'receitas' | 'bebe' | 'contas' | 'ferias' | 'casa' | 'nos'

/** Tamanho final, sem nunca aumentar a imagem. */
export function dimensoes(largura: number, altura: number, max: number) {
  const maior = Math.max(largura, altura)
  if (maior <= max) return { largura, altura }
  const f = max / maior
  return {
    largura: Math.max(1, Math.round(largura * f)),
    altura: Math.max(1, Math.round(altura * f)),
  }
}

export const caminhoFoto = (agregadoId: string, modulo: ModuloFoto, id: string) =>
  `${agregadoId}/${modulo}/${id}.webp`

/** A miniatura vive ao lado da grande: x.webp → x.min.webp. */
export const caminhoMiniatura = (caminho: string) => caminho.replace(/\.webp$/, '.min.webp')

export interface FotoLeve {
  grande: Blob
  miniatura: Blob
}

/**
 * Codificador WebP em WASM (@jsquash/webp) para quando o browser não gera WebP no canvas
 * (Safari, decisão do Nuno de 07/12). Só é descarregado na primeira fotografia.
 */
async function codificarWasm(imagem: ImageData, qualidade: number): Promise<Blob> {
  const { default: encode } = await import('@jsquash/webp/encode')
  const dados = await encode(imagem, { quality: Math.round(qualidade * 100) })
  return new Blob([dados], { type: TIPO })
}

function desenhar(fonte: ImageBitmap, max: number) {
  const { largura, altura } = dimensoes(fonte.width, fonte.height, max)
  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Sem canvas 2D')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(fonte, 0, 0, largura, altura)
  return { canvas, ctx }
}

async function codificar(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const nativo = await new Promise<Blob | null>((r) => canvas.toBlob(r, TIPO, QUALIDADE))
  if (nativo?.type === TIPO) return nativo
  // O Safari devolve PNG quando se pede WebP.
  return codificarWasm(ctx.getImageData(0, 0, canvas.width, canvas.height), QUALIDADE)
}

/** Gera a versão grande e a miniatura a partir da fotografia escolhida (que não é enviada). */
export async function prepararFoto(ficheiro: Blob): Promise<FotoLeve> {
  if (!ficheiro.type.startsWith('image/')) throw new Error('Não é uma imagem')
  // A orientação EXIF é aplicada ao desenhar; os metadados (GPS incluído) não passam para o WebP.
  const fonte = await createImageBitmap(ficheiro, { imageOrientation: 'from-image' })
  try {
    const g = desenhar(fonte, LADO_GRANDE)
    const grande = await codificar(g.canvas, g.ctx)
    const m = desenhar(fonte, LADO_MINIATURA)
    const miniatura = await codificar(m.canvas, m.ctx)
    return { grande, miniatura }
  } finally {
    fonte.close()
  }
}
