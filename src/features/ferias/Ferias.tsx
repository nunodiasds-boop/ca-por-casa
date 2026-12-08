import { useState } from 'react'
import { ExternalLink, ListChecks, Luggage, Pencil, Plus } from 'lucide-react'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { Etiqueta } from '@/components/Etiqueta'
import { Folha } from '@/components/Folha'
import { CampoFoto, FotoGuardada } from '@/components/Foto'
import { BotaoApagar, Verificar } from '@/components/BotaoApagar'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import type { ModeloMala, Viagem } from '@/core/dados/tipos'
import { hojeEmLisboa } from '@/core/recorrencia'
import { intervaloDatas, NOMES_MODELO } from '@/core/ferias/mala'
import { normalizarLink } from '@/features/receitas/vista'
import { Campo, entrada, Interruptor, legenda } from '@/features/tarefas/FormularioTarefa'
import { cn } from '@/lib/utils'

type FolhaAberta =
  { tipo: 'viagem'; id: string } | { tipo: 'formulario'; id?: string } | { tipo: 'modelos' } | null

/** Férias (secção 7.6): viagens, mala a partir dos modelos e Modo férias automático. */
export function Ferias({ voltar = '/mais' }: { voltar?: string | null }) {
  const d = useDados()
  const { ferias } = d
  const { mostrar } = useAvisos()
  const [folha, setFolha] = useState<FolhaAberta>(null)
  const hoje = hojeEmLisboa(d.agora())
  const proximas = ferias.viagens.filter((v) => v.fim >= hoje)
  const passadas = ferias.viagens.filter((v) => v.fim < hoje).reverse()

  return (
    <Pagina titulo="Férias" voltar={voltar ?? undefined}>
      <div className="rounded-cartao border-line bg-surf border px-4">
        <Interruptor
          rotulo="Modo férias automático"
          descricao="Durante cada viagem, as tarefas não essenciais ficam em pausa."
          ativo={ferias.automatico}
          aoMudar={async (ligado) => {
            try {
              await ferias.definirAutomatico(ligado)
              mostrar(ligado ? 'Modo férias automático ligado' : 'Modo férias automático desligado')
            } catch {
              mostrar('Não foi possível mudar. Verifica a ligação.')
            }
          }}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={() => setFolha({ tipo: 'formulario' })}>
          <Plus aria-hidden />
          Nova viagem
        </Button>
        <Button variant="contorno" onClick={() => setFolha({ tipo: 'modelos' })}>
          <ListChecks aria-hidden />
          Modelos da mala
        </Button>
      </div>

      <Seccao titulo="Próximas">
        {ferias.aCarregar ? (
          <Cartao>
            <p className="text-muted">A carregar…</p>
          </Cartao>
        ) : proximas.length === 0 ? (
          <Cartao>
            <p className="text-muted">Ainda não há viagens marcadas.</p>
          </Cartao>
        ) : (
          <ListaViagens
            viagens={proximas}
            hoje={hoje}
            abrir={(id) => setFolha({ tipo: 'viagem', id })}
          />
        )}
      </Seccao>

      {passadas.length > 0 && (
        <Seccao titulo="Passadas">
          <ListaViagens
            viagens={passadas}
            hoje={hoje}
            abrir={(id) => setFolha({ tipo: 'viagem', id })}
          />
        </Seccao>
      )}

      {folha?.tipo === 'viagem' && (
        <DetalheViagem
          id={folha.id}
          aoFechar={() => setFolha(null)}
          aoEditar={() => setFolha({ tipo: 'formulario', id: folha.id })}
        />
      )}
      {folha?.tipo === 'formulario' && (
        <FormularioViagem
          id={folha.id}
          aoFechar={(id) => setFolha(id ? { tipo: 'viagem', id } : null)}
        />
      )}
      {folha?.tipo === 'modelos' && <Modelos aoFechar={() => setFolha(null)} />}
    </Pagina>
  )
}

function ListaViagens({
  viagens,
  hoje,
  abrir,
}: {
  viagens: Viagem[]
  hoje: string
  abrir: (id: string) => void
}) {
  return (
    <ul className="flex flex-col gap-2">
      {viagens.map((v) => (
        <li key={v.id}>
          <button
            type="button"
            onClick={() => abrir(v.id)}
            className="rounded-cartao border-line bg-surf flex w-full items-center gap-3 border p-3 text-left"
          >
            <span className="bg-soft text-acc flex size-12 shrink-0 items-center justify-center rounded-2xl">
              <Luggage className="size-6" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{v.destino}</span>
              <span className="text-muted block text-sm">{intervaloDatas(v.inicio, v.fim)}</span>
            </span>
            {v.inicio <= hoje && hoje <= v.fim && <Etiqueta>Em curso</Etiqueta>}
          </button>
        </li>
      ))}
    </ul>
  )
}

function DetalheViagem({
  id,
  aoFechar,
  aoEditar,
}: {
  id: string
  aoFechar: () => void
  aoEditar: () => void
}) {
  const { ferias } = useDados()
  const { mostrar } = useAvisos()
  const [novo, setNovo] = useState('')
  const [reserva, setReserva] = useState<{ id?: string } | null>(null)
  const v = ferias.viagens.find((x) => x.id === id)
  if (!v) return null
  const mala = ferias.mala.filter((m) => m.viagem_id === id).sort((a, b) => a.ordem - b.ordem)
  const reservas = ferias.reservas.filter((r) => r.viagem_id === id)

  const copiar = async (modelo: ModeloMala) => {
    try {
      await ferias.copiarModelo(id, modelo)
      mostrar(`Modelo ${NOMES_MODELO[modelo]} copiado para a mala`)
    } catch {
      mostrar('Não foi possível copiar. Verifica a ligação.')
    }
  }

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      titulo={v.destino}
      descricao={intervaloDatas(v.inicio, v.fim)}
    >
      <div className="flex flex-col gap-6">
        {v.notas && <p className="whitespace-pre-line">{v.notas}</p>}

        <section>
          <h3 className={legenda}>Mala</h3>
          <div className="mb-2 flex flex-wrap gap-2">
            {(['base', 'bebe'] as const).map((m) => (
              <Button key={m} size="sm" variant="suave" onClick={() => void copiar(m)}>
                <ListChecks aria-hidden />
                Copiar modelo {NOMES_MODELO[m]}
              </Button>
            ))}
          </div>
          {mala.length > 0 && (
            <ul className="rounded-cartao border-line bg-surf divide-line divide-y border px-3">
              {mala.map((m) => (
                <li key={m.id} className="flex items-center gap-1">
                  <Verificar
                    feito={m.feito}
                    rotulo={m.texto}
                    aoMudar={(f) => void ferias.marcarMala(m.id, f)}
                  />
                  <span className={cn('flex-1', m.feito && 'text-muted line-through')}>
                    {m.texto}
                  </span>
                  <Button
                    size="sm"
                    variant="fantasma"
                    aria-label={`Tirar ${m.texto}`}
                    onClick={() => void ferias.apagarMala(m.id)}
                  >
                    Tirar
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!novo.trim()) return
              void ferias.adicionarMala(id, novo.trim())
              setNovo('')
            }}
          >
            <input
              aria-label="Acrescentar à mala"
              placeholder="Acrescentar à mala"
              value={novo}
              onChange={(e) => setNovo(e.target.value)}
              className={entrada}
            />
            <Button type="submit" variant="contorno" aria-label="Acrescentar">
              <Plus aria-hidden />
            </Button>
          </form>
        </section>

        <section>
          <h3 className={legenda}>Reservas e documentos</h3>
          {reservas.length > 0 && (
            <ul className="mb-2 flex flex-col gap-2">
              {reservas.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setReserva({ id: r.id })}
                    className="rounded-cartao border-line bg-surf flex w-full items-center gap-3 border p-3 text-left"
                  >
                    {r.ficheiro_path && (
                      <FotoGuardada
                        caminho={r.ficheiro_path}
                        miniatura
                        alt=""
                        className="size-12 shrink-0 rounded-xl"
                      />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{r.texto}</span>
                      {r.link && (
                        <span className="text-muted block truncate text-sm">{r.link}</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Button size="sm" variant="contorno" onClick={() => setReserva({})}>
            <Plus aria-hidden />
            Reserva ou documento
          </Button>
        </section>

        <div className="flex flex-wrap gap-2">
          <Button variant="contorno" onClick={aoEditar}>
            <Pencil aria-hidden />
            Editar
          </Button>
          <BotaoApagar
            aviso={`${v.destino}: apagada`}
            aoApagar={async () => {
              await ferias.apagarViagem(id)
              aoFechar()
            }}
          />
        </div>
      </div>
      {reserva && (
        <FormularioReserva viagemId={id} id={reserva.id} aoFechar={() => setReserva(null)} />
      )}
    </Folha>
  )
}

function FormularioViagem({ id, aoFechar }: { id?: string; aoFechar: (id?: string) => void }) {
  const d = useDados()
  const { mostrar } = useAvisos()
  const original = id ? d.ferias.viagens.find((v) => v.id === id) : undefined
  const [destino, setDestino] = useState(original?.destino ?? '')
  const [inicio, setInicio] = useState(original?.inicio ?? '')
  const [fim, setFim] = useState(original?.fim ?? '')
  const [notas, setNotas] = useState(original?.notas ?? '')
  const [erro, setErro] = useState<string | null>(null)
  const [aGravar, setAGravar] = useState(false)

  const gravar = async () => {
    if (!destino.trim()) return setErro('Escreve o destino.')
    if (!inicio || !fim) return setErro('Escolhe as datas.')
    if (fim < inicio) return setErro('O regresso tem de ser depois da partida.')
    setAGravar(true)
    try {
      const novoId = await d.ferias.guardarViagem(
        { destino: destino.trim(), inicio, fim, notas: notas.trim() || null },
        id,
      )
      mostrar(id ? 'Alterações gravadas' : `${destino.trim()}: criada`)
      aoFechar(novoId)
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    } finally {
      setAGravar(false)
    }
  }

  return (
    <Folha aberta aoFechar={() => aoFechar(id)} titulo={id ? 'Editar viagem' : 'Nova viagem'}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <Campo rotulo="Destino" id="v-destino">
          <input
            id="v-destino"
            value={destino}
            onChange={(e) => setDestino(e.target.value)}
            className={entrada}
            autoComplete="off"
          />
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo rotulo="Partida" id="v-inicio">
            <input
              id="v-inicio"
              type="date"
              value={inicio}
              onChange={(e) => {
                setInicio(e.target.value)
                if (!fim || fim < e.target.value) setFim(e.target.value)
              }}
              className={entrada}
            />
          </Campo>
          <Campo rotulo="Regresso" id="v-fim">
            <input
              id="v-fim"
              type="date"
              value={fim}
              min={inicio || undefined}
              onChange={(e) => setFim(e.target.value)}
              className={entrada}
            />
          </Campo>
        </div>
        <Campo rotulo="Notas" id="v-notas">
          <textarea
            id="v-notas"
            rows={3}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            className={cn(entrada, 'py-2')}
          />
        </Campo>
        {d.ferias.automatico && (
          <p className="text-muted text-sm">
            Com o Modo férias automático, as tarefas não essenciais ficam em pausa entre estas
            datas.
          </p>
        )}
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

function FormularioReserva({
  viagemId,
  id,
  aoFechar,
}: {
  viagemId: string
  id?: string
  aoFechar: () => void
}) {
  const { ferias, fotos } = useDados()
  const { mostrar } = useAvisos()
  const original = id ? ferias.reservas.find((r) => r.id === id) : undefined
  const [texto, setTexto] = useState(original?.texto ?? '')
  const [link, setLink] = useState(original?.link ?? '')
  const [foto, setFoto] = useState<string | null>(original?.ficheiro_path ?? null)
  const [erro, setErro] = useState<string | null>(null)

  const gravar = async () => {
    if (!texto.trim()) return setErro('Escreve o que é (ex.: voo, hotel, seguro).')
    const l = normalizarLink(link)
    if (link.trim() && !l) return setErro('O link não parece válido.')
    try {
      await ferias.guardarReserva(
        { viagem_id: viagemId, texto: texto.trim(), link: l, ficheiro_path: foto },
        id,
      )
      if (original?.ficheiro_path && original.ficheiro_path !== foto)
        void fotos.apagar(original.ficheiro_path)
      mostrar('Gravado')
      aoFechar()
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    }
  }

  return (
    <Folha aberta aoFechar={aoFechar} titulo={id ? 'Reserva ou documento' : 'Nova reserva'}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <Campo rotulo="O quê" id="r-texto" ajuda="Ex.: voo com o código da reserva, hotel, seguro">
          <input
            id="r-texto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            className={entrada}
            autoComplete="off"
          />
        </Campo>
        <Campo rotulo="Link" id="r-link">
          <input
            id="r-link"
            type="url"
            inputMode="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className={entrada}
          />
        </Campo>
        <div>
          <p className={legenda}>Fotografia do documento</p>
          <CampoFoto modulo="ferias" caminho={foto} aoMudar={setFoto} alt={texto || 'Documento'} />
        </div>
        {original?.link && (
          <a
            href={original.link}
            target="_blank"
            rel="noreferrer"
            className="text-acc min-h-toque inline-flex items-center gap-2 font-semibold"
          >
            <ExternalLink className="size-5" aria-hidden />
            Abrir o link
          </a>
        )}
        {erro && (
          <p role="alert" className="text-warn font-semibold">
            {erro}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="lg">
            Gravar
          </Button>
          {id && (
            <BotaoApagar
              aviso="Apagado"
              aoApagar={async () => {
                await ferias.apagarReserva(id)
                aoFechar()
              }}
            />
          )}
        </div>
      </form>
    </Folha>
  )
}

/** Modelos reutilizáveis da mala ("Base" e "Bebé"). */
function Modelos({ aoFechar }: { aoFechar: () => void }) {
  const { ferias } = useDados()
  const [modelo, setModelo] = useState<ModeloMala>('base')
  const [novo, setNovo] = useState('')
  const linhas = ferias.modelos.filter((m) => m.modelo === modelo).sort((a, b) => a.ordem - b.ordem)
  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      titulo="Modelos da mala"
      descricao="Cada viagem copia o modelo que escolheres. Mudar o modelo não mexe nas malas já feitas."
    >
      <div
        role="radiogroup"
        aria-label="Modelo"
        className="bg-surf border-line grid grid-cols-2 rounded-full border p-1"
      >
        {(['base', 'bebe'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={modelo === m}
            onClick={() => setModelo(m)}
            className={cn(
              'min-h-toque rounded-full text-sm font-semibold',
              modelo === m ? 'bg-acc text-on-acc' : 'text-muted',
            )}
          >
            {NOMES_MODELO[m]}
          </button>
        ))}
      </div>
      {linhas.length === 0 ? (
        <p className="text-muted mt-3">
          Ainda vazio. Ao copiar para uma viagem pela primeira vez, começa com uma lista sugerida.
        </p>
      ) : (
        <ul className="rounded-cartao border-line bg-surf divide-line mt-3 divide-y border px-3">
          {linhas.map((l) => (
            <li key={l.id} className="flex min-h-12 items-center gap-2">
              <span className="flex-1">{l.texto}</span>
              <Button
                size="sm"
                variant="fantasma"
                aria-label={`Tirar ${l.texto}`}
                onClick={() => void ferias.apagarModelo(l.id)}
              >
                Tirar
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!novo.trim()) return
          void ferias.adicionarModelo(modelo, novo.trim())
          setNovo('')
        }}
      >
        <input
          aria-label={`Acrescentar ao modelo ${NOMES_MODELO[modelo]}`}
          placeholder="Acrescentar"
          value={novo}
          onChange={(e) => setNovo(e.target.value)}
          className={entrada}
        />
        <Button type="submit" variant="contorno" aria-label="Acrescentar">
          <Plus aria-hidden />
        </Button>
      </form>
    </Folha>
  )
}
