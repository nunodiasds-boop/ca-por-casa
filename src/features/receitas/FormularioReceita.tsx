import { useRef, useState } from 'react'
import { Folha } from '@/components/Folha'
import { CampoFoto } from '@/components/Foto'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { Campo, entrada, legenda } from '@/features/tarefas/FormularioTarefa'
import { cn } from '@/lib/utils'
import { lerEtiquetas, lerIngredientes, normalizarLink } from './vista'

/** Nova receita ou edição: fotografia, título, link, fonte, notas, etiquetas e ingredientes. */
export function FormularioReceita({
  id,
  inicial,
  aoFechar,
}: {
  id?: string
  /** Vindo da partilha do telemóvel (Web Share Target): link e título já preenchidos. */
  inicial?: { link?: string | null; titulo?: string | null }
  /** Com o id da receita gravada, ou sem nada se cancelou. */
  aoFechar: (id?: string) => void
}) {
  const { receitas, fotos } = useDados()
  const { mostrar } = useAvisos()
  const original = id ? receitas.lista.find((r) => r.id === id) : undefined
  const [titulo, setTitulo] = useState(original?.titulo ?? inicial?.titulo ?? '')
  const [link, setLink] = useState(original?.link ?? inicial?.link ?? '')
  const [fonte, setFonte] = useState(original?.fonte ?? '')
  const [notas, setNotas] = useState(original?.notas ?? '')
  const [etiquetas, setEtiquetas] = useState(original?.etiquetas.join(', ') ?? '')
  const [ingredientes, setIngredientes] = useState(original?.ingredientes.join('\n') ?? '')
  const [foto, setFoto] = useState<string | null>(original?.foto_path ?? null)
  const [erro, setErro] = useState<string | null>(null)
  const [aGravar, setAGravar] = useState(false)
  // Fotografias enviadas neste formulário: as que não ficarem são apagadas.
  const enviadas = useRef(new Set<string>())

  const mudarFoto = (c: string | null) => {
    if (c) enviadas.current.add(c)
    setFoto(c)
  }
  const limpar = (ficar: string | null) => {
    for (const c of enviadas.current) if (c !== ficar) void fotos.apagar(c)
  }
  const cancelar = () => {
    limpar(null)
    aoFechar()
  }

  const gravar = async () => {
    if (!titulo.trim()) return setErro('Escreve o título.')
    const l = normalizarLink(link)
    if (link.trim() && !l) return setErro('O link não parece válido.')
    setAGravar(true)
    try {
      const novoId = await receitas.guardar(
        {
          titulo: titulo.trim(),
          link: l,
          fonte: fonte.trim() || null,
          notas: notas.trim() || null,
          etiquetas: lerEtiquetas(etiquetas),
          ingredientes: lerIngredientes(ingredientes),
          foto_path: foto,
        },
        id,
      )
      limpar(foto)
      if (original?.foto_path && original.foto_path !== foto) void fotos.apagar(original.foto_path)
      mostrar(id ? 'Alterações gravadas' : `${titulo.trim()}: criada`)
      aoFechar(novoId)
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    } finally {
      setAGravar(false)
    }
  }

  return (
    <Folha aberta aoFechar={cancelar} titulo={id ? 'Editar receita' : 'Nova receita'}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <div>
          <p className={legenda}>Fotografia</p>
          <CampoFoto
            modulo="receitas"
            caminho={foto}
            aoMudar={mudarFoto}
            alt={titulo || 'Receita'}
          />
        </div>
        <Campo rotulo="Título" id="r-titulo">
          <input
            id="r-titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className={entrada}
            autoComplete="off"
          />
        </Campo>
        <Campo rotulo="Link de origem" id="r-link">
          <input
            id="r-link"
            type="url"
            inputMode="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className={entrada}
          />
        </Campo>
        <Campo rotulo="Fonte" id="r-fonte" ajuda="Ex.: site, Instagram, livro da avó">
          <input
            id="r-fonte"
            value={fonte}
            onChange={(e) => setFonte(e.target.value)}
            className={entrada}
            list="r-fontes"
          />
          <datalist id="r-fontes">
            <option value="site" />
            <option value="Instagram" />
            <option value="livro da avó" />
          </datalist>
        </Campo>
        <Campo rotulo="Ingredientes" id="r-ingredientes" ajuda="Um por linha">
          <textarea
            id="r-ingredientes"
            rows={5}
            value={ingredientes}
            onChange={(e) => setIngredientes(e.target.value)}
            className={cn(entrada, 'py-2')}
          />
        </Campo>
        <Campo rotulo="Etiquetas" id="r-etiquetas" ajuda="Separadas por vírgulas">
          <input
            id="r-etiquetas"
            value={etiquetas}
            onChange={(e) => setEtiquetas(e.target.value)}
            className={entrada}
            autoComplete="off"
          />
        </Campo>
        <Campo rotulo="Notas" id="r-notas">
          <textarea
            id="r-notas"
            rows={3}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            className={cn(entrada, 'py-2')}
          />
        </Campo>
        {erro && (
          <p role="alert" className="text-warn font-semibold">
            {erro}
          </p>
        )}
        <Button type="submit" size="lg" disabled={aGravar}>
          {aGravar ? 'A gravar…' : 'Gravar'}
        </Button>
      </form>
    </Folha>
  )
}
