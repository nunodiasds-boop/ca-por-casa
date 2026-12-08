import { CalendarClock, ChevronRight, ReceiptText, ShoppingBasket } from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { FiltroPessoas } from '@/components/FiltroPessoas'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { useDados } from '@/core/dados/contexto'
import { useFiltroPessoa } from '@/core/pessoas/pessoas'
import { dataPorExtenso, saudacao } from '@/core/datas'
import { textoDestino } from '@/core/calendario/destino'
import {
  dataLocal,
  diaMes,
  hojeEmLisboa,
  horaEmLisboa,
  pausaEmCurso,
  textoQuando,
  textoPeriodicidade,
  textoQuem,
} from '@/core/recorrencia'
import { useIrPara } from '@/app/navegacao'
import { useFolhas } from '@/app/folhas'
import { useFiltroTipo } from '@/features/tarefas/filtros'
import { CartaoTarefa } from './CartaoTarefa'
import { FaixaBebe } from './FaixaBebe'
import {
  agendadosDaSemana,
  avatarDe,
  calcularLinhas,
  contasDaSemana,
  emBreve,
  horaBonita,
  paraHoje,
} from '@/features/tarefas/vista'

/** Página Hoje, layout 1 (secção 4), por esta ordem. */
export function Hoje() {
  const d = useDados()
  const { filtro } = useFiltroPessoa()
  const irPara = useIrPara()
  const { abrirDetalhe } = useFolhas()
  const definirTipo = useFiltroTipo((s) => s.definir)
  const agora = d.agora()
  const hoje = hojeEmLisboa(agora)

  const linhas = calcularLinhas(d.itens, d.conclusoes, d.pausas, hoje, filtro)
  const pausa = pausaEmCurso(d.pausas, hoje)
  const emPausa = linhas.filter((l) => l.est.estado === 'em_pausa').length
  const pendentes = paraHoje(linhas)
  const tratadasHoje = linhas.some((l) =>
    l.conclusoes.some((c) => !c.desfeita && hojeEmLisboa(new Date(c.feita_em)) === hoje),
  )
  const agendados = agendadosDaSemana(linhas, hoje, horaEmLisboa(agora)).slice(0, 3)
  const breve = emBreve(linhas).slice(0, 3)
  const nCompras = d.compras.itens.filter((c) => c.na_lista && !c.riscado).length
  const nContas = contasDaSemana(linhas, hoje).length

  return (
    <Pagina titulo={`${saudacao(agora)}, ${d.nomes[d.eu]}`} subtitulo={dataPorExtenso(agora)}>
      <FiltroPessoas />

      {pausa && (
        <div className="rounded-cartao bg-soft mt-4 flex items-center gap-3 p-4">
          <p className="flex-1 text-sm font-semibold">
            {pausa.tipo === 'bebe' ? 'Modo bebé' : 'Modo férias'} ligado · {emPausa}{' '}
            {emPausa === 1 ? 'tarefa' : 'tarefas'} em pausa até {diaMes(dataLocal(pausa.fim))}
          </p>
          <Button size="sm" variant="contorno" onClick={() => void d.desligarPausa(pausa)}>
            Desligar
          </Button>
        </div>
      )}

      <FaixaBebe />

      <Seccao titulo="Para hoje">
        {d.aCarregar ? (
          <Cartao>
            <p className="text-muted">A carregar…</p>
          </Cartao>
        ) : pendentes.length === 0 ? (
          <Cartao>
            <p className="text-muted">
              {tratadasHoje ? 'Tudo tratado por hoje.' : 'Nada para hoje.'}
            </p>
          </Cartao>
        ) : (
          <ul className="flex flex-col gap-2">
            {pendentes.map((l) => (
              <li key={l.item.id}>
                <CartaoTarefa linha={l} hoje={hoje} />
              </li>
            ))}
          </ul>
        )}
      </Seccao>

      {agendados.length > 0 && (
        <Seccao titulo="Agendado">
          <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
            {agendados.map(({ item }) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => abrirDetalhe(item.id)}
                  className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
                >
                  <CalendarClock className="text-acc size-5 shrink-0" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-muted text-sm font-semibold">
                      {textoQuando(dataLocal(item.proxima_data!), hoje)}
                      {item.hora && ` · ${horaBonita(item.hora)}`}
                    </p>
                    <p className="font-bold">{item.titulo}</p>
                    <p className="text-muted text-sm">{textoDestino(item.quem)}</p>
                  </div>
                  <Avatar quem={avatarDe(item)} tamanho={32} />
                </button>
              </li>
            ))}
          </ul>
        </Seccao>
      )}

      {breve.length > 0 && (
        <Seccao titulo="Em breve">
          <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
            {breve.map(({ item, est }) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => abrirDetalhe(item.id)}
                  className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
                >
                  <Avatar quem={avatarDe(item)} tamanho={32} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{item.titulo}</p>
                    <p className="text-muted text-sm">
                      {textoPeriodicidade(item.periodicidade)} ·{' '}
                      {'data' in est && textoQuando(est.data, hoje)} · {textoQuem(item, d.nomes)}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              definirTipo('todas')
              irPara('tarefas')
            }}
            className="text-acc min-h-toque mt-1 flex items-center gap-1 text-sm font-semibold"
          >
            ver tudo
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </Seccao>
      )}

      <section className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => irPara('compras')}
          className="rounded-cartao border-line bg-surf flex min-h-20 flex-col items-start gap-1 border p-4 text-left"
        >
          <ShoppingBasket className="text-acc size-5" aria-hidden />
          <span className="font-bold">Compras</span>
          <span className="text-muted text-sm">
            {nCompras} {nCompras === 1 ? 'item' : 'itens'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            definirTipo('contas')
            irPara('tarefas')
          }}
          className="rounded-cartao border-line bg-surf flex min-h-20 flex-col items-start gap-1 border p-4 text-left"
        >
          <ReceiptText className="text-acc size-5" aria-hidden />
          <span className="font-bold">Contas esta semana</span>
          <span className="text-muted text-sm">{nContas} a tratar</span>
        </button>
      </section>
    </Pagina>
  )
}
