import { useEffect, useMemo } from 'react'
import { CalendarClock, Check, ChevronsRight, RotateCcw, Undo2 } from 'lucide-react'
import { Avatar, type QuemAvatar } from '@/components/Avatar'
import { FiltroPessoas } from '@/components/FiltroPessoas'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { usePessoas, useFiltroPessoa } from '@/core/pessoas/pessoas'
import { dataPorExtenso } from '@/core/datas'
import {
  dataLocal,
  diaMes,
  estado,
  somarDias,
  somarMeses,
  textoEmPausa,
  textoPeriodicidade,
  textoQuando,
  textoQuem,
  textoTratado,
  textoUltimaVez,
  tratadoRecente,
  ultimaVez,
  visivelPara,
  type ChavePessoa,
  type DataLocal,
  type Estado,
} from '@/core/recorrencia'
import { cn } from '@/lib/utils'
import { agoraDe, useDemo } from './store'
import type { ConclusaoDemo, ItemDemo } from './dados'
import { Cenarios } from './Cenarios'

const NOMES = { nuno: 'Nuno', rita: 'Rita' }

function avatarDe(item: ItemDemo): QuemAvatar {
  if (item.quem === 'alternar') return item.proximo_quem ?? 'ambos'
  if (item.quem === 'nuno' || item.quem === 'rita') return item.quem
  return 'ambos'
}

/**
 * Demonstração com dados fictícios (pedido do Nuno, 07/12): mostra o motor de datas a funcionar
 * com um "hoje" simulado. Nada é gravado na base de dados. Sai no Dia 7.
 */
export function Demo() {
  const s = useDemo()
  const { eu } = usePessoas()
  const { filtro } = useFiltroPessoa()
  const hoje = dataLocal(s.hoje)
  const agora = agoraDe(s)
  const quemTrata: ChavePessoa = eu?.chave ?? 'nuno'

  const linhas = useMemo(
    () =>
      s.itens
        .filter((i) => visivelPara(i, filtro))
        .map((i) => ({
          item: i,
          est: estado(i, hoje, s.pausa ? [s.pausa] : []),
          conclusoes: s.conclusoes.filter((c) => c.item_id === i.id),
        })),
    [s.itens, s.conclusoes, s.pausa, hoje, filtro],
  )
  const tarefas = linhas.filter((l) => l.item.tipo !== 'agendamento')
  const por = (...e: Estado['estado'][]) =>
    tarefas
      .filter((l) => e.includes(l.est.estado))
      .sort((a, b) => ('data' in a.est && 'data' in b.est ? (a.est.data < b.est.data ? -1 : 1) : 0))
  const emPausa = por('em_pausa')
  const ctx = { hoje, quemTrata, agora }

  return (
    <Pagina titulo="Demonstração" subtitulo="Dados fictícios · nada é gravado" voltar="/mais">
      <Cartao>
        <p className="text-muted text-sm font-medium">Dia simulado</p>
        <p className="text-lg font-bold">
          {dataPorExtenso(agora)} · {s.hora}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="contorno"
            onClick={() => s.definirAgora(somarDias(hoje, -1), s.hora)}
          >
            − 1 dia
          </Button>
          <Button
            size="sm"
            variant="contorno"
            onClick={() => s.definirAgora(somarDias(hoje, 1), s.hora)}
          >
            + 1 dia
          </Button>
          <Button
            size="sm"
            variant="contorno"
            onClick={() => s.definirAgora(somarDias(hoje, 7), s.hora)}
          >
            + 1 semana
          </Button>
          <Button
            size="sm"
            variant="contorno"
            onClick={() => s.definirAgora(somarMeses(hoje, 1), s.hora)}
          >
            + 1 mês
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="text-muted text-sm font-medium" htmlFor="demo-data">
            Ir para
          </label>
          <input
            id="demo-data"
            type="date"
            value={s.hoje}
            onChange={(e) => e.target.value && s.definirAgora(e.target.value, s.hora)}
            className="min-h-toque border-line bg-surf rounded-xl border px-3"
          />
          <input
            aria-label="Hora simulada"
            type="time"
            value={s.hora}
            onChange={(e) => e.target.value && s.definirAgora(s.hoje, e.target.value)}
            className="min-h-toque border-line bg-surf rounded-xl border px-3"
          />
          <Button size="sm" variant="fantasma" onClick={s.repor}>
            <RotateCcw aria-hidden />
            Repor
          </Button>
        </div>
        <p className="text-muted mt-3 text-sm">
          Tratas como {NOMES[quemTrata]}. As contas com débito direto passam a tratadas às 06:00 do
          dia de vencimento.
        </p>
      </Cartao>

      <div className="mt-4">
        <FiltroPessoas />
      </div>

      {s.pausa && s.pausa.fim >= s.hoje && s.pausa.inicio <= s.hoje ? (
        <div className="rounded-cartao bg-soft mt-4 flex items-center gap-3 p-4">
          <p className="flex-1 text-sm font-semibold">
            Modo bebé ligado · {emPausa.length} {emPausa.length === 1 ? 'tarefa' : 'tarefas'} em
            pausa até {diaMes(dataLocal(s.pausa.fim))}
          </p>
          <Button size="sm" variant="contorno" onClick={s.desligarPausa}>
            Desligar
          </Button>
        </div>
      ) : (
        <Button className="mt-4" size="sm" variant="suave" onClick={() => s.ligarPausa(14)}>
          Ligar Modo bebé (2 semanas)
        </Button>
      )}

      <Grupo titulo="Para hoje" vazio="Nada para hoje." linhas={por('atrasada', 'hoje')} {...ctx} />
      <Agendado itens={linhas.filter((l) => l.item.tipo === 'agendamento').map((l) => l.item)} />
      <Grupo titulo="Em breve" linhas={por('em_breve')} {...ctx} />
      <Grupo titulo="Em pausa" linhas={emPausa} {...ctx} />
      <Grupo titulo="Mais tarde (escondidas)" linhas={por('escondida')} {...ctx} />
      <Grupo titulo="Concluídas" linhas={por('concluida')} {...ctx} />

      <Cenarios />

      <AvisoDesfazer />
      <div className="h-6" />
    </Pagina>
  )
}

type LinhaDados = { item: ItemDemo; est: Estado; conclusoes: ConclusaoDemo[] }

function Grupo({
  titulo,
  vazio,
  linhas,
  ...contexto
}: {
  titulo: string
  vazio?: string
  linhas: LinhaDados[]
  hoje: DataLocal
  quemTrata: ChavePessoa
  agora: Date
}) {
  if (!linhas.length && !vazio) return null
  return (
    <Seccao titulo={titulo}>
      {linhas.length === 0 ? (
        <Cartao>
          <p className="text-muted">{vazio}</p>
        </Cartao>
      ) : (
        <ul className="flex flex-col gap-2">
          {linhas.map((l) => (
            <Linha key={l.item.id} {...l} {...contexto} />
          ))}
        </ul>
      )}
    </Seccao>
  )
}

function Linha({
  item,
  est,
  conclusoes,
  hoje,
  quemTrata,
  agora,
}: {
  item: ItemDemo
  est: Estado
  conclusoes: ConclusaoDemo[]
  hoje: DataLocal
  quemTrata: ChavePessoa
  agora: Date
}) {
  const { tratar, adiar } = useDemo()
  const atrasada = est.estado === 'atrasada'
  const ultima = ultimaVez(conclusoes)
  const recente = tratadoRecente(conclusoes, agora)
  const quando =
    est.estado === 'concluida'
      ? 'concluída'
      : est.estado === 'em_pausa'
        ? textoEmPausa(est.ate)
        : textoQuando(est.data, hoje)
  const historico = conclusoes
    .filter((c) => !c.desfeita)
    .sort((a, b) => (a.feita_em < b.feita_em ? 1 : -1))
    .slice(0, 6)

  return (
    <li
      className={cn(
        'rounded-cartao border-line bg-surf border p-4',
        est.estado === 'em_pausa' && 'opacity-60',
      )}
    >
      <div className="flex items-start gap-3">
        <Avatar quem={avatarDe(item)} tamanho={36} />
        <div className="min-w-0 flex-1">
          <p className="font-bold">{item.titulo}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {item.tipo === 'conta' && <Etiqueta>Conta</Etiqueta>}
            {item.debito_direto && <Etiqueta>Débito direto</Etiqueta>}
            {item.essencial && <Etiqueta>Essencial</Etiqueta>}
            {item.modo === 'depois_feita' && <Etiqueta>Depois de feita</Etiqueta>}
            {item.adiado_para && <Etiqueta>Adiada</Etiqueta>}
          </div>
          <p className="text-muted mt-1 text-sm">
            {textoPeriodicidade(item.periodicidade)} ·{' '}
            <span className={cn(atrasada && 'text-warn font-semibold')}>{quando}</span> ·{' '}
            {textoQuem(item, NOMES)}
          </p>
          {'data' in est && est.estado !== 'em_pausa' && (
            <p className="text-muted text-sm">
              Data deste ciclo: {diaMes(est.data)}
              {item.adiado_para &&
                item.proxima_data &&
                ` (era ${diaMes(dataLocal(item.proxima_data))})`}
              {` · aviso ${item.janela_dias === 0 ? 'no dia' : `${item.janela_dias} ${item.janela_dias === 1 ? 'dia' : 'dias'} antes`}`}
            </p>
          )}
          {item.mb_referencia && (
            <p className="text-muted text-sm">
              MB · Ent. {item.mb_entidade} · Ref.{' '}
              {item.mb_referencia.replace(/(\d{3})(?=\d)/g, '$1 ')}
            </p>
          )}
          <p className="text-muted text-sm">{textoUltimaVez(ultima, NOMES)}</p>
          {recente && (
            <p className="text-acc text-sm font-semibold">{textoTratado(recente, NOMES)}</p>
          )}
          {historico.length > 0 && (
            <details className="mt-1">
              <summary className="text-acc min-h-toque flex cursor-pointer items-center text-sm font-semibold">
                Histórico
              </summary>
              <ul className="text-muted text-sm">
                {historico.map((c) => (
                  <li key={c.id}>{textoUltimaVez(c, NOMES).replace('Última vez: ', '')}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
      {est.estado !== 'concluida' && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => tratar(item.id, quemTrata)}>
            <Check aria-hidden />
            Tratado
          </Button>
          <Button size="sm" variant="contorno" onClick={() => adiar(item.id, 1)}>
            <ChevronsRight aria-hidden />
            Adiar 1 dia
          </Button>
          <Button size="sm" variant="contorno" onClick={() => adiar(item.id, 7)}>
            Adiar 1 semana
          </Button>
        </div>
      )}
    </li>
  )
}

function Etiqueta({ children }: { children: string }) {
  return (
    <span className="bg-soft text-ink rounded-full px-2 py-0.5 text-xs font-semibold">
      {children}
    </span>
  )
}

function Agendado({ itens }: { itens: ItemDemo[] }) {
  if (!itens.length) return null
  return (
    <Seccao titulo="Agendado">
      <ul className="flex flex-col gap-2">
        {itens.map((i) => (
          <li
            key={i.id}
            className="rounded-cartao border-line bg-surf flex items-center gap-3 border p-4"
          >
            <CalendarClock className="text-acc size-5" aria-hidden />
            <div className="flex-1">
              <p className="font-bold">{i.titulo}</p>
              <p className="text-muted text-sm">
                {i.proxima_data && diaMes(dataLocal(i.proxima_data))} · {i.hora} · Casa
              </p>
            </div>
            <Avatar quem={avatarDe(i)} tamanho={32} />
          </li>
        ))}
      </ul>
    </Seccao>
  )
}

/** Aviso de 5 s com Desfazer, depois de tratar (secção 4.5). */
function AvisoDesfazer() {
  const { ultima, conclusoes, itens, desfazer, esquecerUltima } = useDemo()
  useEffect(() => {
    if (!ultima) return
    const t = setTimeout(esquecerUltima, 5000)
    return () => clearTimeout(t)
  }, [ultima, esquecerUltima])
  const c = conclusoes.find((x) => x.id === ultima)
  if (!c) return null
  const titulo = itens.find((i) => i.id === c.item_id)?.titulo
  return (
    <div
      role="status"
      className="bg-ink text-bg fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+96px)] z-30 mx-auto flex max-w-xl items-center gap-3 rounded-2xl p-3 pl-4 shadow-lg"
    >
      <p className="flex-1 text-sm font-semibold">{titulo}: tratado</p>
      <Button size="sm" variant="suave" onClick={() => desfazer(c.id)}>
        <Undo2 aria-hidden />
        Desfazer
      </Button>
    </div>
  )
}
