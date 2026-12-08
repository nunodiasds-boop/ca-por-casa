import { useMemo } from 'react'
import { supabase } from '../supabase/cliente'
import { caminhoFoto, caminhoMiniatura, prepararFoto, TIPO } from '../fotos/fotos'
import type { Fotos } from './tipos'

const BUCKET = 'fotos'
/** URLs assinados válidos por 1 hora. */
export const VALIDADE_URL_S = 3600

/** Fotografias no bucket privado "fotos", só versões leves (secção 10). */
export function useFotosSupabase(agregadoId: string | null): Fotos {
  return useMemo<Fotos>(
    () => ({
      enviar: async (modulo, ficheiro) => {
        if (!agregadoId) throw new Error('Sem sessão')
        const { grande, miniatura } = await prepararFoto(ficheiro)
        const caminho = caminhoFoto(agregadoId, modulo, crypto.randomUUID())
        const opcoes = { contentType: TIPO, upsert: false, cacheControl: '31536000' }
        const a = await supabase.storage.from(BUCKET).upload(caminho, grande, opcoes)
        if (a.error) throw new Error(a.error.message)
        const b = await supabase.storage
          .from(BUCKET)
          .upload(caminhoMiniatura(caminho), miniatura, opcoes)
        if (b.error) {
          await supabase.storage.from(BUCKET).remove([caminho])
          throw new Error(b.error.message)
        }
        return caminho
      },
      url: async (caminho, miniatura) => {
        const { data, error } = await supabase.storage
          .from(BUCKET)
          .createSignedUrl(miniatura ? caminhoMiniatura(caminho) : caminho, VALIDADE_URL_S)
        if (error) throw new Error(error.message)
        return data.signedUrl
      },
      apagar: async (caminho) => {
        await supabase.storage.from(BUCKET).remove([caminho, caminhoMiniatura(caminho)])
      },
    }),
    [agregadoId],
  )
}
