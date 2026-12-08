import { useState } from 'react'
import {
  BookOpen,
  Eye,
  EyeOff,
  ExternalLink,
  FileText,
  KeyRound,
  Phone,
  Plus,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { Etiqueta } from '@/components/Etiqueta'
import { Folha } from '@/components/Folha'
import { CampoFoto, FotoGuardada } from '@/components/Foto'
import { BotaoApagar } from '@/components/BotaoApagar'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import type { DadosCasa, RegistoCasa, TipoCasa } from '@/core/dados/tipos'
import { dataLocal, diaMes, hojeEmLisboa, type DataLocal } from '@/core/recorrencia'
import { normalizarLink } from '@/features/receitas/vista'
import { Campo, entrada, Escolha, legenda } from '@/features/tarefas/FormularioTarefa'
import { cn } from '@/lib/utils'
import { estadoGarantia, fimDaGarantia, garantiasEmAviso, SECCOES, textoFaltam } from './vista'

const ICONE: Record<TipoCasa, LucideIcon> = {
  garantia: ShieldCheck,
  contrato: FileText,
  manual: BookOpen,
  contacto: UserRound,
  codigo: KeyRound,
}

type FolhaAberta = { id?: string; tipo: TipoCasa } | null

/** Casa (secção 7.8): garantias com aviso, contratos, manuais, contactos e códigos. */
export function Casa({ voltar = '/mais' }: { voltar?: string | null }) {
  const d = useDados()
  const { casa } = d
  const hoje = hojeEmLisboa(d.agora())
  const [folha, setFolha] = useState<FolhaAberta>(null)
  const avisos = garantiasEmAviso(casa.lista, hoje)

  return (
    <Pagina titulo="Casa" voltar={voltar ?? undefined}>
      {avisos.length > 0 && (
        <div role="status" className="rounded-cartao border-warn bg-surf mb-2 border-2 p-4">
          {avisos.map((g) => {
            const e = estadoGarantia(g.fim_garantia!, hoje)
            return (
              <p key={g.id} className="flex items-start gap-2 font-semibold">
                <TriangleAlert className="text-warn mt-0.5 size-5 shrink-0" aria-hidden />
                <span>
                  Garantia · {g.titulo} {e.estado === 'em_aviso' && textoFaltam(e.dias)} (
                  {diaMes(dataLocal(g.fim_garantia!))})
                </span>
              </p>
            )
          })}
        </div>
      )}

      {casa.aCarregar ? (
        <Cartao>
          <p className="text-muted">A carregar…</p>
        </Cartao>
      ) : (
        SECCOES.map((s) => {
          const linhas = casa.lista.filter((r) => r.tipo === s.tipo)
          return (
            <Seccao key={s.tipo} titulo={s.titulo}>
              {linhas.length > 0 && (
                <ul className="mb-2 flex flex-col gap-2">
                  {linhas.map((r) => (
                    <li key={r.id}>
                      <Linha r={r} hoje={hoje} abrir={() => setFolha({ id: r.id, tipo: r.tipo })} />
                    </li>
                  ))}
                </ul>
              )}
              <Button size="sm" variant="contorno" onClick={() => setFolha({ tipo: s.tipo })}>
                <Plus aria-hidden />
                {s.singular}
              </Button>
            </Seccao>
          )
        })
      )}

      {folha && <FormularioCasa {...folha} aoFechar={() => setFolha(null)} />}
    </Pagina>
  )
}

function Linha({ r, hoje, abrir }: { r: RegistoCasa; hoje: DataLocal; abrir: () => void }) {
  const Icone = ICONE[r.tipo]
  const [ver, setVer] = useState(false)
  const g = r.tipo === 'garantia' && r.fim_garantia ? estadoGarantia(r.fim_garantia, hoje) : null
  const dados = r.dados_json
  const sub =
    r.tipo === 'garantia' && r.fim_garantia
      ? `até ${diaMes(dataLocal(r.fim_garantia))}`
      : r.tipo === 'contrato'
        ? [dados.entidade, dados.cliente && `Cliente ${dados.cliente}`].filter(Boolean).join(' · ')
        : r.tipo === 'contacto'
          ? dados.telefone
          : null

  return (
    <div className="rounded-cartao border-line bg-surf flex items-center gap-2 border p-2 pl-3">
      <button
        type="button"
        onClick={abrir}
        className="min-h-toque flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        {r.ficheiro_path ? (
          <FotoGuardada
            caminho={r.ficheiro_path}
            miniatura
            alt=""
            className="size-10 shrink-0 rounded-xl"
          />
        ) : (
          <span className="bg-soft text-acc flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Icone className="size-5" aria-hidden />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{r.titulo}</span>
          {sub && <span className="text-muted block truncate text-sm">{sub}</span>}
          {r.tipo === 'codigo' && (
            <span className="block font-mono text-[15px]">{ver ? dados.codigo : '••••••'}</span>
          )}
        </span>
        {g?.estado === 'em_aviso' && <Etiqueta>A acabar</Etiqueta>}
        {g?.estado === 'acabou' && <Etiqueta>Acabou</Etiqueta>}
      </button>
      {r.tipo === 'codigo' && (
        <Button
          size="icon"
          variant="fantasma"
          aria-label={ver ? `Esconder ${r.titulo}` : `Mostrar ${r.titulo}`}
          aria-pressed={ver}
          onClick={() => setVer(!ver)}
        >
          {ver ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </Button>
      )}
      {r.tipo === 'contacto' && dados.telefone && (
        <Button size="icon" variant="fantasma" asChild>
          <a href={`tel:${dados.telefone.replace(/\s+/g, '')}`} aria-label={`Ligar a ${r.titulo}`}>
            <Phone aria-hidden />
          </a>
        </Button>
      )}
      {(r.tipo === 'manual' || r.tipo === 'contrato') && dados.link && (
        <Button size="icon" variant="fantasma" asChild>
          <a href={dados.link} target="_blank" rel="noreferrer" aria-label={`Abrir ${r.titulo}`}>
            <ExternalLink aria-hidden />
          </a>
        </Button>
      )}
    </div>
  )
}

const DURACOES = [
  { valor: '12', rotulo: '1 ano' },
  { valor: '24', rotulo: '2 anos' },
  { valor: '36', rotulo: '3 anos' },
  { valor: '60', rotulo: '5 anos' },
]

function FormularioCasa({
  id,
  tipo,
  aoFechar,
}: {
  id?: string
  tipo: TipoCasa
  aoFechar: () => void
}) {
  const { casa, fotos } = useDados()
  const { mostrar } = useAvisos()
  const original = id ? casa.lista.find((r) => r.id === id) : undefined
  const o = original?.dados_json ?? {}
  const [titulo, setTitulo] = useState(original?.titulo ?? '')
  const [dados, setDados] = useState<DadosCasa>(o)
  const [meses, setMeses] = useState(String(o.meses ?? 24))
  const [foto, setFoto] = useState<string | null>(original?.ficheiro_path ?? null)
  const [erro, setErro] = useState<string | null>(null)
  const [aGravar, setAGravar] = useState(false)
  const seccao = SECCOES.find((s) => s.tipo === tipo)!
  const campo = (k: keyof DadosCasa) => ({
    value: (dados[k] as string | undefined) ?? '',
    onChange: (e: { target: { value: string } }) => setDados({ ...dados, [k]: e.target.value }),
    className: entrada,
  })
  const fim =
    tipo === 'garantia' && dados.compra && Number(meses) > 0
      ? fimDaGarantia(dataLocal(dados.compra), Number(meses))
      : null

  const gravar = async () => {
    if (!titulo.trim())
      return setErro(tipo === 'garantia' ? 'Escreve o produto.' : 'Escreve o nome.')
    if (tipo === 'garantia' && !fim) return setErro('Escolhe a data de compra.')
    const link = dados.link ? normalizarLink(dados.link) : null
    if (dados.link?.trim() && !link) return setErro('O link não parece válido.')
    // Só os campos deste tipo, sem textos vazios.
    const limpo = Object.fromEntries(
      Object.entries({ ...dados, link, meses: tipo === 'garantia' ? Number(meses) : undefined })
        .map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
        .filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ) as DadosCasa
    setAGravar(true)
    try {
      await casa.guardar(
        {
          tipo,
          titulo: titulo.trim(),
          dados_json: limpo,
          fim_garantia: fim,
          ficheiro_path: foto,
        },
        id,
      )
      if (original?.ficheiro_path && original.ficheiro_path !== foto)
        void fotos.apagar(original.ficheiro_path)
      mostrar(id ? 'Alterações gravadas' : `${titulo.trim()}: guardado`)
      aoFechar()
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    } finally {
      setAGravar(false)
    }
  }

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      titulo={id ? `Editar ${seccao.singular.toLowerCase()}` : seccao.singular}
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <Campo
          rotulo={tipo === 'garantia' ? 'Produto' : 'Nome'}
          id="c-titulo"
          ajuda={
            tipo === 'contrato'
              ? 'Ex.: Luz, Água, Internet, Seguro da casa'
              : tipo === 'codigo'
                ? 'Ex.: Wi-Fi, Alarme, Portão'
                : undefined
          }
        >
          <input
            id="c-titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className={entrada}
            autoComplete="off"
          />
        </Campo>

        {tipo === 'garantia' && (
          <>
            <Campo rotulo="Data de compra" id="c-compra">
              <input id="c-compra" type="date" {...campo('compra')} />
            </Campo>
            <Escolha rotulo="Duração" opcoes={DURACOES} valor={meses} aoMudar={setMeses} />
            {fim && <p className="text-muted -mt-2 text-sm">A garantia acaba a {diaMes(fim)}.</p>}
          </>
        )}

        {tipo === 'contrato' && (
          <>
            <Campo rotulo="Entidade" id="c-entidade">
              <input id="c-entidade" autoComplete="off" {...campo('entidade')} />
            </Campo>
            <Campo rotulo="Número de cliente" id="c-cliente">
              <input id="c-cliente" autoComplete="off" {...campo('cliente')} />
            </Campo>
          </>
        )}

        {(tipo === 'contrato' || tipo === 'contacto') && (
          <Campo rotulo="Telefone" id="c-telefone">
            <input id="c-telefone" type="tel" inputMode="tel" {...campo('telefone')} />
          </Campo>
        )}
        {tipo === 'contacto' && (
          <Campo rotulo="Email" id="c-email">
            <input id="c-email" type="email" inputMode="email" {...campo('email')} />
          </Campo>
        )}
        {(tipo === 'contrato' || tipo === 'manual') && (
          <Campo rotulo="Link" id="c-link">
            <input id="c-link" type="url" inputMode="url" {...campo('link')} />
          </Campo>
        )}
        {tipo === 'codigo' && (
          <Campo rotulo="Código" id="c-codigo" ajuda="Só aparece depois de tocar no olho.">
            <input id="c-codigo" autoComplete="off" spellCheck={false} {...campo('codigo')} />
          </Campo>
        )}

        {(tipo === 'garantia' || tipo === 'manual' || tipo === 'contrato') && (
          <div>
            <p className={legenda}>{tipo === 'garantia' ? 'Fotografia da fatura' : 'Fotografia'}</p>
            <CampoFoto
              modulo="casa"
              caminho={foto}
              aoMudar={setFoto}
              alt={titulo || seccao.singular}
            />
          </div>
        )}

        <Campo rotulo="Notas" id="c-notas">
          <textarea id="c-notas" rows={3} {...campo('notas')} className={cn(entrada, 'py-2')} />
        </Campo>

        {erro && (
          <p role="alert" className="text-warn font-semibold">
            {erro}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="lg" disabled={aGravar}>
            {aGravar ? 'A gravar…' : 'Gravar'}
          </Button>
          {id && (
            <BotaoApagar
              aviso={`${original?.titulo ?? ''}: apagado`}
              aoApagar={async () => {
                await casa.apagar(id)
                aoFechar()
              }}
            />
          )}
        </div>
      </form>
    </Folha>
  )
}
