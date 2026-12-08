import { Link, useParams } from 'react-router'
import { CircleCheck, Nfc } from 'lucide-react'
import { Cartao, Pagina } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { useDados } from '@/core/dados/contexto'
import { estado, hojeEmLisboa, textoQuem, textoTratado, tratadoRecente } from '@/core/recorrencia'
import { useAcoesTarefa } from '@/features/tarefas/acoes'
import { textoEstado } from '@/features/tarefas/vista'

/**
 * Link no autocolante (secção 11, forma B): /t/:slug mostra a tarefa com um botão grande
 * "Tratado". Exige sessão iniciada (está dentro do Layout autenticado).
 */
export function TratarAutocolante({ slug: fixo }: { slug?: string } = {}) {
  const params = useParams()
  const slug = fixo ?? params.slug ?? ''
  const d = useDados()
  const { tratar } = useAcoesTarefa()
  const tag = d.nfc.find((t) => t.slug === slug.toLowerCase())
  const item = tag ? d.itens.find((i) => i.id === tag.item_id) : undefined

  if (d.aCarregar) return <Pagina titulo="Autocolante" />
  if (!tag || !item)
    return (
      <Pagina titulo="Autocolante">
        <Cartao>
          <p className="text-muted">
            Este autocolante («{slug}») não está associado a nenhuma tarefa.
          </p>
          <Button className="mt-3" variant="contorno" asChild>
            <Link to="/definicoes">Ver autocolantes</Link>
          </Button>
        </Cartao>
      </Pagina>
    )

  const agora = d.agora()
  const hoje = hojeEmLisboa(agora)
  const est = estado(item, hoje, d.pausas)
  const conclusoes = d.conclusoes.filter((c) => c.item_id === item.id)
  const recente = tratadoRecente(conclusoes, agora)

  return (
    <Pagina titulo={item.titulo} subtitulo={tag.sitio ?? undefined}>
      <Cartao>
        <p className="flex items-center gap-2 font-semibold">
          <Nfc className="text-acc size-5" aria-hidden />
          {textoQuem(item, d.nomes)} · {textoEstado(est, hoje)}
        </p>
        {recente && <p className="text-muted mt-1">{textoTratado(recente, d.nomes)}</p>}
      </Cartao>
      {est.estado === 'concluida' ? (
        <p className="text-muted mt-6 text-center">Esta tarefa já não tem próxima data.</p>
      ) : (
        <Button
          size="lg"
          className="mt-6 min-h-20 w-full text-xl"
          onClick={() => void tratar(item, 'nfc')}
        >
          <CircleCheck className="size-7!" aria-hidden />
          Tratado
        </Button>
      )}
      <Button variant="fantasma" className="mt-3 w-full" asChild>
        <Link to="/">Ir para Hoje</Link>
      </Button>
    </Pagina>
  )
}
