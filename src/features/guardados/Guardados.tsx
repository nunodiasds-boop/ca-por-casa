import { useEffect, useRef, useState } from 'react'
import {
  Bookmark,
  ExternalLink,
  Gift,
  Lightbulb,
  Link2,
  Loader2,
  Pencil,
  Plus,
  Search,
} from 'lucide-react'
import { Cartao, Pagina } from '@/components/Pagina'
import { Etiqueta } from '@/components/Etiqueta'
import { Folha } from '@/components/Folha'
import { BotaoApagar } from '@/components/BotaoApagar'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import type { Guardado, TipoGuardado } from '@/core/dados/tipos'
import type { Preview } from '@/core/guardados/preview'
import { lerEtiquetas, normalizarLink } from '@/features/receitas/vista'
import { Campo, entrada, Escolha } from '@/features/tarefas/FormularioTarefa'
import { cn } from '@/lib/utils'
import { filtrarGuardados, TIPOS, todasEtiquetas, type FiltroTipo } from './vista'

type FolhaAberta = { tipo: 'detalhe'; id: string } | { tipo: 'formulario'; id?: string } | null

const ICONE: Record<TipoGuardado, typeof Link2> = { link: Link2, ideia: Lightbulb, presente: Gift }

/** Guardados (secção 7.7): links, ideias, presentes e wishlist, com etiquetas e pesquisa. */
export function Guardados({ voltar = '/mais' }: { voltar?: string | null }) {
  const { guardados } = useDados()
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState<FiltroTipo>('todos')
  const [etiqueta, setEtiqueta] = useState<string | null>(null)
  const [folha, setFolha] = useState<FolhaAberta>(null)
  const lista = filtrarGuardados(guardados.lista, { texto, tipo, etiqueta })
  const etiquetas = todasEtiquetas(guardados.lista)

  return (
    <Pagina titulo="Guardados" voltar={voltar ?? undefined}>
      <label className="relative block">
        <span className="sr-only">Pesquisar</span>
        <Search
          className="text-muted pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2"
          aria-hidden
        />
        <input
          type="search"
          placeholder="Pesquisar"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className={cn(entrada, 'pl-10')}
        />
      </label>

      <div
        role="radiogroup"
        aria-label="Tipo"
        className="bg-surf border-line mt-3 grid grid-cols-4 rounded-full border p-1"
      >
        {[{ valor: 'todos' as const, plural: 'Todos' }, ...TIPOS].map((t) => (
          <button
            key={t.valor}
            type="button"
            role="radio"
            aria-checked={tipo === t.valor}
            onClick={() => setTipo(t.valor)}
            className={cn(
              'min-h-toque rounded-full px-1 text-sm font-semibold',
              tipo === t.valor ? 'bg-acc text-on-acc' : 'text-muted',
            )}
          >
            {t.plural}
          </button>
        ))}
      </div>

      {etiquetas.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2" aria-label="Etiquetas">
          {etiquetas.map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={etiqueta === e}
              onClick={() => setEtiqueta(etiqueta === e ? null : e)}
              className={cn(
                'min-h-toque rounded-full border px-4 text-sm font-semibold',
                etiqueta === e ? 'bg-acc text-on-acc border-acc' : 'border-line bg-surf',
              )}
            >
              {e}
            </button>
          ))}
        </div>
      )}

      <Button className="mt-3" onClick={() => setFolha({ tipo: 'formulario' })}>
        <Plus aria-hidden />
        Guardar
      </Button>

      <div className="mt-4">
        {guardados.aCarregar ? (
          <Cartao>
            <p className="text-muted">A carregar…</p>
          </Cartao>
        ) : lista.length === 0 ? (
          <Cartao>
            <p className="text-muted">
              {guardados.lista.length
                ? 'Nada encontrado.'
                : 'Ainda não há nada guardado. Também podes partilhar um link do telemóvel para a app.'}
            </p>
          </Cartao>
        ) : (
          <ul className="flex flex-col gap-2">
            {lista.map((g) => (
              <li key={g.id}>
                <CartaoGuardado g={g} abrir={() => setFolha({ tipo: 'detalhe', id: g.id })} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {folha?.tipo === 'detalhe' && (
        <DetalheGuardado
          id={folha.id}
          aoFechar={() => setFolha(null)}
          aoEditar={() => setFolha({ tipo: 'formulario', id: folha.id })}
        />
      )}
      {folha?.tipo === 'formulario' && (
        <FormularioGuardado
          id={folha.id}
          aoFechar={(id) => setFolha(id ? { tipo: 'detalhe', id } : null)}
        />
      )}
    </Pagina>
  )
}

/** Imagem da pré-visualização (URL externo, sem enviar o endereço da app). */
function ImagemPreview({ src, className }: { src: string; className?: string }) {
  const [falhou, setFalhou] = useState(false)
  if (falhou) return null
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFalhou(true)}
      className={cn('object-cover', className)}
    />
  )
}

function CartaoGuardado({ g, abrir }: { g: Guardado; abrir: () => void }) {
  const Icone = ICONE[g.tipo]
  const p = g.preview_json
  return (
    <button
      type="button"
      onClick={abrir}
      className="rounded-cartao border-line bg-surf flex w-full items-center gap-3 border p-3 text-left"
    >
      {p?.imagem ? (
        <ImagemPreview src={p.imagem} className="size-16 shrink-0 rounded-2xl" />
      ) : (
        <span className="bg-soft text-acc flex size-16 shrink-0 items-center justify-center rounded-2xl">
          <Icone className="size-7" aria-hidden />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{g.titulo}</span>
        {(p?.site || g.para_quem) && (
          <span className="text-muted block truncate text-sm">
            {[g.para_quem && `Para: ${g.para_quem}`, p?.site].filter(Boolean).join(' · ')}
          </span>
        )}
        {g.etiquetas.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-1">
            {g.etiquetas.map((e) => (
              <Etiqueta key={e}>{e}</Etiqueta>
            ))}
          </span>
        )}
      </span>
    </button>
  )
}

function DetalheGuardado({
  id,
  aoFechar,
  aoEditar,
}: {
  id: string
  aoFechar: () => void
  aoEditar: () => void
}) {
  const { guardados } = useDados()
  const g = guardados.lista.find((x) => x.id === id)
  if (!g) return null
  const p = g.preview_json
  return (
    <Folha aberta aoFechar={aoFechar} titulo={g.titulo}>
      <div className="flex flex-col gap-4">
        {p?.imagem && <ImagemPreview src={p.imagem} className="max-h-56 w-full rounded-2xl" />}
        {p?.titulo && p.titulo !== g.titulo && <p className="font-semibold">{p.titulo}</p>}
        {p?.descricao && <p className="text-muted">{p.descricao}</p>}
        <p className="text-muted text-sm">
          {TIPOS.find((t) => t.valor === g.tipo)?.rotulo}
          {g.para_quem && ` · Para: ${g.para_quem}`}
        </p>
        {g.etiquetas.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {g.etiquetas.map((e) => (
              <Etiqueta key={e}>{e}</Etiqueta>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {g.url && (
            <Button asChild>
              <a href={g.url} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden />
                Abrir
              </a>
            </Button>
          )}
          <Button variant="contorno" onClick={aoEditar}>
            <Pencil aria-hidden />
            Editar
          </Button>
          <BotaoApagar
            aviso={`${g.titulo}: apagado`}
            aoApagar={async () => {
              await guardados.apagar(id)
              aoFechar()
            }}
          />
        </div>
      </div>
    </Folha>
  )
}

/**
 * Novo guardado ou edição. Com um link, a pré-visualização (título e imagem) é pedida sozinha.
 * Usado também pela partilha do telemóvel (/partilhar).
 */
export function FormularioGuardado({
  id,
  inicial,
  aoFechar,
}: {
  id?: string
  inicial?: { url?: string | null; titulo?: string | null }
  aoFechar: (id?: string) => void
}) {
  const { guardados } = useDados()
  const { mostrar } = useAvisos()
  const original = id ? guardados.lista.find((g) => g.id === id) : undefined
  const [tipo, setTipo] = useState<TipoGuardado>(
    original?.tipo ?? (inicial?.url || !inicial?.titulo ? 'link' : 'ideia'),
  )
  const [url, setUrl] = useState(original?.url ?? inicial?.url ?? '')
  const [titulo, setTitulo] = useState(original?.titulo ?? inicial?.titulo ?? '')
  const [etiquetas, setEtiquetas] = useState(original?.etiquetas.join(', ') ?? '')
  const [paraQuem, setParaQuem] = useState(original?.para_quem ?? '')
  const [preview, setPreview] = useState<Preview | null>(original?.preview_json ?? null)
  const [aLer, setALer] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [aGravar, setAGravar] = useState(false)
  const lido = useRef<string | null>(original?.url ?? null)
  const tituloMexido = useRef(!!(original?.titulo || inicial?.titulo))

  const lerPreview = async (texto: string) => {
    const l = normalizarLink(texto)
    if (!l || lido.current === l) return
    lido.current = l
    setALer(true)
    try {
      const p = await guardados.preview(l)
      setPreview(p)
      if (p?.titulo && !tituloMexido.current) setTitulo(p.titulo)
    } finally {
      setALer(false)
    }
  }

  // Vindo da partilha: lê logo a pré-visualização.
  useEffect(() => {
    if (!id && inicial?.url) void lerPreview(inicial.url)
    // só ao abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const gravar = async () => {
    const l = normalizarLink(url)
    if (url.trim() && !l) return setErro('O link não parece válido.')
    const t = titulo.trim() || preview?.titulo || (l ? new URL(l).hostname : '')
    if (!t) return setErro('Escreve um título.')
    setAGravar(true)
    try {
      const novoId = await guardados.guardar(
        {
          tipo,
          titulo: t.slice(0, 200),
          url: l,
          preview_json: l ? preview : null,
          etiquetas: lerEtiquetas(etiquetas),
          para_quem: tipo === 'presente' ? paraQuem.trim() || null : null,
        },
        id,
      )
      mostrar(id ? 'Alterações gravadas' : `${t}: guardado`)
      aoFechar(novoId)
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    } finally {
      setAGravar(false)
    }
  }

  return (
    <Folha aberta aoFechar={() => aoFechar(id)} titulo={id ? 'Editar' : 'Guardar'}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <Escolha
          rotulo="Tipo"
          opcoes={TIPOS.map((t) => ({ valor: t.valor, rotulo: t.rotulo }))}
          valor={tipo}
          aoMudar={setTipo}
        />
        <Campo rotulo="Link" id="g-url">
          <input
            id="g-url"
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={() => void lerPreview(url)}
            className={entrada}
          />
        </Campo>
        {(aLer || preview) && (
          <div className="rounded-cartao border-line bg-surf flex items-center gap-3 border p-3">
            {aLer ? (
              <>
                <Loader2 className="text-muted size-5 animate-spin" aria-hidden />
                <span className="text-muted">A ler a página…</span>
              </>
            ) : (
              <>
                {preview?.imagem ? (
                  <ImagemPreview src={preview.imagem} className="size-14 shrink-0 rounded-xl" />
                ) : (
                  <Bookmark className="text-acc size-6 shrink-0" aria-hidden />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{preview?.titulo ?? 'Sem título'}</span>
                  {preview?.site && (
                    <span className="text-muted block text-sm">{preview.site}</span>
                  )}
                </span>
              </>
            )}
          </div>
        )}
        <Campo rotulo="Título" id="g-titulo">
          <input
            id="g-titulo"
            value={titulo}
            onChange={(e) => {
              tituloMexido.current = true
              setTitulo(e.target.value)
            }}
            className={entrada}
            autoComplete="off"
          />
        </Campo>
        {tipo === 'presente' && (
          <Campo rotulo="Para quem" id="g-para" ajuda="Ex.: Bebé, Rita, mãe do Nuno">
            <input
              id="g-para"
              value={paraQuem}
              onChange={(e) => setParaQuem(e.target.value)}
              className={entrada}
              autoComplete="off"
            />
          </Campo>
        )}
        <Campo rotulo="Etiquetas" id="g-etiquetas" ajuda="Separadas por vírgulas">
          <input
            id="g-etiquetas"
            value={etiquetas}
            onChange={(e) => setEtiquetas(e.target.value)}
            className={entrada}
            autoComplete="off"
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
