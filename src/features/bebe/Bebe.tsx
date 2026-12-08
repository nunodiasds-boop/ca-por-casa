import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { CalendarClock, CalendarPlus, Check, Moon, Plus, Syringe, X } from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { FotoGuardada } from '@/components/Foto'
import { Button } from '@/components/ui/button'
import { useDados } from '@/core/dados/contexto'
import { comparar, dataLocal, diaMes, hojeEmLisboa, textoQuando } from '@/core/recorrencia'
import type { Faixa, Marco } from '@/core/dados/tipos'
import { useFolhas } from '@/app/folhas'
import { avatarDe, horaBonita } from '@/features/tarefas/vista'
import { entrada } from '@/features/tarefas/FormularioTarefa'
import { ETIQUETA_BEBE } from '@/features/tarefas/formulario'
import { cn } from '@/lib/utils'
import { FormularioMarco } from './FormularioMarco'
import { ModoNoite } from './ModoNoite'
import {
  consultas,
  faixaAtual,
  faixasVisiveis,
  MARCOS_SUGERIDOS,
  rotuloFaixa,
  textoIdade,
} from './vista'

export type Separador = 'experimentar' | 'marcos' | 'saude'
const SEPARADORES: { valor: Separador; rotulo: string }[] = [
  { valor: 'experimentar', rotulo: 'Para experimentar' },
  { valor: 'marcos', rotulo: 'Marcos' },
  { valor: 'saude', rotulo: 'Saúde' },
]

/** Bebé (secção 7.5): para experimentar, marcos, saúde e modo noite. */
export function Bebe({
  voltar = '/mais',
  separadorInicial = 'experimentar',
}: {
  /** null na demonstração (sem seta e com o separador em memória). */
  voltar?: string | null
  separadorInicial?: Separador
}) {
  const { bebe, agora } = useDados()
  const [params, setParams] = useSearchParams()
  const [local, setLocal] = useState<Separador>(separadorInicial)
  // Na app o separador fica no endereço (?separador=saude) para a faixa de Hoje abrir o certo.
  const doEndereco = params.get('separador') as Separador | null
  const separador = voltar === null ? local : (doEndereco ?? 'experimentar')
  const escolher = (s: Separador) =>
    voltar === null ? setLocal(s) : setParams({ separador: s }, { replace: true })
  const [noite, setNoite] = useState(false)
  const hoje = hojeEmLisboa(agora())
  const nascimento = bebe.nascimento ? dataLocal(bebe.nascimento) : null

  return (
    <Pagina titulo="Bebé" subtitulo={textoIdade(nascimento, hoje)} voltar={voltar ?? undefined}>
      <Button size="lg" className="w-full" onClick={() => setNoite(true)}>
        <Moon aria-hidden />
        Modo noite
      </Button>

      <div
        role="tablist"
        aria-label="Bebé"
        className="bg-surf border-line mt-4 grid grid-cols-[1.6fr_1fr_1fr] rounded-full border p-1"
      >
        {SEPARADORES.map((s) => (
          <button
            key={s.valor}
            type="button"
            role="tab"
            aria-selected={separador === s.valor}
            onClick={() => escolher(s.valor)}
            className={cn(
              'min-h-toque rounded-full px-2 text-sm font-semibold whitespace-nowrap',
              separador === s.valor ? 'bg-acc text-on-acc' : 'text-muted',
            )}
          >
            {s.rotulo}
          </button>
        ))}
      </div>

      {separador === 'experimentar' && <ParaExperimentar />}
      {separador === 'marcos' && <Marcos />}
      {separador === 'saude' && <Saude />}

      {noite && <ModoNoite aoFechar={() => setNoite(false)} />}
    </Pagina>
  )
}

function ParaExperimentar() {
  const { bebe, agora } = useDados()
  const hoje = hojeEmLisboa(agora())
  const nascimento = bebe.nascimento ? dataLocal(bebe.nascimento) : null
  const atual = faixaAtual(nascimento, hoje)
  // A fase atual primeiro; as anteriores continuam à mão.
  const faixas = faixasVisiveis(nascimento, hoje).reverse()

  return (
    <>
      {faixas.map((f) => (
        <FaixaAtividades key={f} faixa={f} atual={f === atual} />
      ))}
      {bebe.atividades.length === 0 && !bebe.aCarregar && (
        <p className="text-muted mt-4 text-sm">
          Acrescenta atividades à fase em que o bebé está; a fase seguinte aparece sozinha.
        </p>
      )}
    </>
  )
}

function FaixaAtividades({ faixa, atual }: { faixa: Faixa; atual: boolean }) {
  const { bebe, agora } = useDados()
  const [texto, setTexto] = useState('')
  const hoje = hojeEmLisboa(agora())
  const lista = bebe.atividades.filter((a) => a.faixa === faixa).sort((a, b) => a.ordem - b.ordem)

  return (
    <Seccao titulo={`${rotuloFaixa(faixa)}${atual ? ' · agora' : ''}`}>
      <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
        {lista.map((a) => (
          <li key={a.id} className="flex min-h-14 items-center pr-1">
            <button
              type="button"
              role="checkbox"
              aria-checked={!!a.experimentada_em}
              onClick={() => void bebe.experimentar(a.id, a.experimentada_em ? null : hoje)}
              className="flex min-h-14 flex-1 items-center gap-3 py-2 pl-4 text-left"
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                  a.experimentada_em ? 'bg-acc border-acc' : 'border-muted',
                )}
              >
                {a.experimentada_em && <Check className="text-on-acc size-4" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{a.texto}</span>
                {a.experimentada_em && (
                  <span className="text-muted block text-sm">
                    Experimentámos · {diaMes(dataLocal(a.experimentada_em))}
                  </span>
                )}
              </span>
            </button>
            <button
              type="button"
              aria-label={`Tirar ${a.texto}`}
              onClick={() => void bebe.apagarAtividade(a.id)}
              className="text-muted flex size-11 items-center justify-center"
            >
              <X className="size-5" aria-hidden />
            </button>
          </li>
        ))}
        <li>
          <form
            className="flex items-center gap-2 p-2 pl-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!texto.trim()) return
              void bebe.adicionarAtividade(faixa, texto.trim())
              setTexto('')
            }}
          >
            <label htmlFor={`nova-${faixa}`} className="sr-only">
              Nova atividade ({rotuloFaixa(faixa)})
            </label>
            <input
              id={`nova-${faixa}`}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Acrescentar atividade…"
              autoComplete="off"
              className="min-h-toque bg-bg border-line min-w-0 flex-1 rounded-xl border px-3 text-[16px]"
            />
            <Button type="submit" size="icon" aria-label="Acrescentar" disabled={!texto.trim()}>
              <Plus aria-hidden />
            </Button>
          </form>
        </li>
      </ul>
    </Seccao>
  )
}

function Marcos() {
  const { bebe } = useDados()
  const [aberto, setAberto] = useState<{ marco?: Marco; titulo?: string } | null>(null)
  const registados = bebe.marcos
    .filter((m) => m.data)
    .sort((a, b) => comparar(dataLocal(b.data!), dataLocal(a.data!)))
  const porRegistar = bebe.marcos.filter((m) => !m.data)
  const sugestoes = MARCOS_SUGERIDOS.filter((t) => !bebe.marcos.some((m) => m.titulo === t))

  return (
    <>
      {registados.length > 0 && (
        <Seccao titulo="Registados">
          <ul className="flex flex-col gap-2">
            {registados.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => setAberto({ marco: m })}
                  className="rounded-cartao border-line bg-surf flex w-full items-center gap-3 border p-3 text-left"
                >
                  {m.foto_path && (
                    <FotoGuardada
                      caminho={m.foto_path}
                      miniatura
                      alt=""
                      className="size-16 shrink-0 rounded-2xl"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="text-muted block text-sm font-semibold">
                      {diaMes(dataLocal(m.data!))}
                    </span>
                    <span className="block font-bold">{m.titulo}</span>
                    {m.nota && <span className="text-muted block text-sm">{m.nota}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Seccao>
      )}

      <Seccao titulo="Por registar">
        <div className="flex flex-wrap gap-2">
          {porRegistar.map((m) => (
            <Button key={m.id} variant="suave" onClick={() => setAberto({ marco: m })}>
              {m.titulo}
            </Button>
          ))}
          {sugestoes.map((t) => (
            <Button key={t} variant="suave" onClick={() => setAberto({ titulo: t })}>
              {t}
            </Button>
          ))}
          <Button variant="contorno" onClick={() => setAberto({})}>
            <Plus aria-hidden />
            Outro marco
          </Button>
        </div>
      </Seccao>

      {aberto && (
        <FormularioMarco
          marco={aberto.marco}
          titulo={aberto.titulo}
          aoFechar={() => setAberto(null)}
        />
      )}
    </>
  )
}

function Saude() {
  const d = useDados()
  const { bebe } = d
  const { abrirDetalhe, abrirFormulario } = useFolhas()
  const [nome, setNome] = useState('')
  const [idade, setIdade] = useState('')
  const hoje = hojeEmLisboa(d.agora())
  const todas = consultas(d.itens)
  const proximas = todas.filter((i) => comparar(dataLocal(i.proxima_data!), hoje) >= 0)
  const passadas = todas.filter((i) => comparar(dataLocal(i.proxima_data!), hoje) < 0).reverse()
  const vacinas = [...bebe.vacinas].sort((a, b) => a.ordem - b.ordem)

  const linhaConsulta = (i: (typeof todas)[number]) => (
    <li key={i.id}>
      <button
        type="button"
        onClick={() => abrirDetalhe(i.id)}
        className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
      >
        <CalendarClock className="text-acc size-5 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="text-muted block text-sm font-semibold">
            {textoQuando(dataLocal(i.proxima_data!), hoje)}
            {i.hora && ` · ${horaBonita(i.hora)}`}
          </span>
          <span className="block font-bold">{i.titulo}</span>
          {i.local && <span className="text-muted block text-sm">{i.local}</span>}
        </span>
        <Avatar quem={avatarDe(i)} tamanho={32} />
      </button>
    </li>
  )

  return (
    <>
      <Seccao titulo="Consultas">
        <Button
          variant="contorno"
          className="mb-2"
          onClick={() =>
            abrirFormulario({
              tipo: 'agendamento',
              titulo: 'Consulta do bebé',
              quem: 'ambos',
              proxima_data: hoje,
              etiquetas: [ETIQUETA_BEBE],
            })
          }
        >
          <CalendarPlus aria-hidden />
          Nova consulta
        </Button>
        {proximas.length === 0 && passadas.length === 0 ? (
          <Cartao>
            <p className="text-muted">
              Sem consultas. As consultas são agendamentos com a etiqueta Bebé.
            </p>
          </Cartao>
        ) : (
          <>
            {proximas.length > 0 && (
              <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
                {proximas.map(linhaConsulta)}
              </ul>
            )}
            {passadas.length > 0 && (
              <details className="mt-2">
                <summary className="min-h-toque text-acc flex cursor-pointer items-center text-sm font-semibold">
                  Consultas anteriores
                </summary>
                <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
                  {passadas.map(linhaConsulta)}
                </ul>
              </details>
            )}
          </>
        )}
      </Seccao>

      <Seccao titulo="Vacinas (boletim)">
        <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
          {vacinas.map((v) => (
            <li key={v.id} className="flex min-h-14 items-center pr-1">
              <button
                type="button"
                role="checkbox"
                aria-checked={!!v.feita_em}
                onClick={() => void bebe.marcarVacina(v.id, v.feita_em ? null : hoje)}
                className="flex min-h-14 flex-1 items-center gap-3 py-2 pl-4 text-left"
              >
                <span
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-md border-2',
                    v.feita_em ? 'bg-acc border-acc' : 'border-muted',
                  )}
                >
                  {v.feita_em && <Check className="text-on-acc size-4" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{v.nome}</span>
                  <span className="text-muted block text-sm">
                    {[v.idade, v.feita_em && `Feita a ${diaMes(dataLocal(v.feita_em))}`]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
              </button>
              <button
                type="button"
                aria-label={`Tirar ${v.nome}`}
                onClick={() => void bebe.apagarVacina(v.id)}
                className="text-muted flex size-11 items-center justify-center"
              >
                <X className="size-5" aria-hidden />
              </button>
            </li>
          ))}
          <li>
            <form
              className="flex flex-col gap-2 p-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (!nome.trim()) return
                void bebe.adicionarVacina(nome.trim(), idade.trim() || null)
                setNome('')
                setIdade('')
              }}
            >
              <div className="flex gap-2">
                <input
                  aria-label="Vacina"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Vacina (como no boletim)"
                  autoComplete="off"
                  className={cn(entrada, 'bg-bg min-w-0 flex-1')}
                />
                <input
                  aria-label="Idade"
                  value={idade}
                  onChange={(e) => setIdade(e.target.value)}
                  placeholder="Idade"
                  autoComplete="off"
                  className={cn(entrada, 'bg-bg w-28')}
                />
              </div>
              <Button type="submit" variant="contorno" disabled={!nome.trim()}>
                <Syringe aria-hidden />
                Acrescentar vacina
              </Button>
            </form>
          </li>
        </ul>
      </Seccao>
    </>
  )
}
