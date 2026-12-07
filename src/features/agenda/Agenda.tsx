import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  CalendarClock,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  ReceiptText,
  RefreshCw,
} from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { FiltroPessoas } from '@/components/FiltroPessoas'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { useFiltroPessoa } from '@/core/pessoas/pessoas'
import { hojeEmLisboa, horaCurta, inicioDaSemana, somarDias } from '@/core/recorrencia'
import type { Interruptores } from '@/core/calendario/regras'
import type { LigacaoGoogle } from '@/core/dados/tipos'
import { useFolhas } from '@/app/folhas'
import { avatarDe, horaBonita } from '@/features/tarefas/vista'
import { Interruptor } from '@/features/tarefas/FormularioTarefa'
import { cn } from '@/lib/utils'
import { nomeDoDia, semanaDaAgenda, textoSemana } from './vista'

const REGRESSO: Record<string, string> = {
  ligado: 'Conta Google ligada.',
  cancelado: 'A ligação à Google foi cancelada.',
  expirou: 'O pedido expirou. Tenta outra vez.',
  'sem-permissao': 'Falta autorizar o acesso ao Google Calendar. Tenta outra vez.',
  'sem-acesso-offline': 'A Google não deu acesso permanente. Tenta outra vez.',
  erro: 'Não foi possível ligar a conta Google. Tenta outra vez.',
}

const O_QUE_VAI: { chave: keyof Interruptores; rotulo: string; descricao?: string }[] = [
  { chave: 'agendamentos', rotulo: 'Agendamentos' },
  { chave: 'contas', rotulo: 'Contas' },
  { chave: 'tarefas_com_dia', rotulo: 'Tarefas com dia marcado' },
  {
    chave: 'tarefas_dia_a_dia',
    rotulo: 'Tarefas do dia a dia',
    descricao: 'Semanais e as que contam depois de feitas',
  },
  { chave: 'ferias', rotulo: 'Férias' },
]

/** Agenda (secção 7.3): semana, agendamentos, calendários e o que vai para o calendário. */
export function Agenda() {
  const d = useDados()
  const { filtro } = useFiltroPessoa()
  const { abrirDetalhe, abrirFormulario } = useFolhas()
  const { mostrar } = useAvisos()
  const [params, setParams] = useSearchParams()
  const hoje = hojeEmLisboa(d.agora())
  const [segunda, setSegunda] = useState(() => inicioDaSemana(hoje))
  const estaSemana = inicioDaSemana(hoje)

  // Regresso da página de autorização da Google (?google=ligado).
  const regresso = params.get('google')
  useEffect(() => {
    if (!regresso) return
    mostrar(REGRESSO[regresso] ?? REGRESSO.erro!)
    setParams({}, { replace: true })
  }, [regresso, mostrar, setParams])

  const dias = semanaDaAgenda(d.itens, segunda, filtro, d.calendarios.interruptores)
  const vazia = dias.every((x) => x.linhas.length === 0)

  return (
    <Pagina titulo="Agenda">
      <FiltroPessoas />

      <div className="mt-4 flex items-center gap-1">
        <Button
          size="icon"
          variant="fantasma"
          aria-label="Semana anterior"
          onClick={() => setSegunda(somarDias(segunda, -7))}
        >
          <ChevronLeft className="size-6" aria-hidden />
        </Button>
        <p className="flex-1 text-center text-lg font-bold" aria-live="polite">
          {segunda === estaSemana ? 'Esta semana' : textoSemana(segunda)}
          {segunda === estaSemana && (
            <span className="text-muted block text-sm font-medium">{textoSemana(segunda)}</span>
          )}
        </p>
        <Button
          size="icon"
          variant="fantasma"
          aria-label="Semana seguinte"
          onClick={() => setSegunda(somarDias(segunda, 7))}
        >
          <ChevronRight className="size-6" aria-hidden />
        </Button>
      </div>
      <div className="mt-2 flex gap-2">
        <Button
          onClick={() =>
            abrirFormulario({
              tipo: 'agendamento',
              quem: 'ambos',
              proxima_data: segunda === estaSemana ? hoje : segunda,
            })
          }
        >
          <CalendarPlus aria-hidden />
          Novo agendamento
        </Button>
        {segunda !== estaSemana && (
          <Button variant="contorno" onClick={() => setSegunda(estaSemana)}>
            Hoje
          </Button>
        )}
      </div>

      {vazia ? (
        <div className="mt-4">
          <Cartao>
            <p className="text-muted">Nada marcado nesta semana.</p>
          </Cartao>
        </div>
      ) : (
        dias.map(
          (dia, i) =>
            dia.linhas.length > 0 && (
              <section key={dia.data} className="mt-5">
                <h2
                  className={cn(
                    'mb-2 text-[13px] font-bold tracking-wide uppercase',
                    dia.data === hoje ? 'text-acc' : 'text-muted',
                  )}
                >
                  {dia.data === hoje ? `Hoje · ${nomeDoDia(dia.data, i)}` : nomeDoDia(dia.data, i)}
                </h2>
                <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
                  {dia.linhas.map(({ item, destino }) => {
                    const Icone =
                      item.tipo === 'agendamento'
                        ? CalendarClock
                        : item.tipo === 'conta'
                          ? ReceiptText
                          : ListChecks
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => abrirDetalhe(item.id)}
                          className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
                        >
                          <Icone className="text-acc size-5 shrink-0" aria-hidden />
                          <div className="min-w-0 flex-1">
                            <p className="text-muted text-sm font-semibold">
                              {item.hora ? horaBonita(item.hora) : 'Dia todo'}
                              {item.tipo === 'conta' && ' · Conta'}
                              {item.tipo === 'tarefa' && ' · Tarefa'}
                            </p>
                            <p className="font-bold">{item.titulo}</p>
                            <p className="text-muted text-sm">{destino ?? 'Só na app'}</p>
                          </div>
                          <Avatar quem={avatarDe(item)} tamanho={32} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ),
        )
      )}

      <Calendarios />
    </Pagina>
  )
}

function textoLigacao(l: LigacaoGoogle | undefined) {
  if (!l?.ligado) return 'Não ligado'
  if (l.erro) return l.erro
  return l.email ?? 'Ligado'
}

function Calendarios() {
  const d = useDados()
  const { mostrar } = useAvisos()
  const [ocupado, setOcupado] = useState(false)
  const c = d.calendarios
  const de = (k: 'nuno' | 'rita') => c.ligacoes.find((l) => l.chave === k)
  const casa = c.ligacoes.find((l) => l.ligado && l.casa)
  const leitura = c.ligacoes.map((l) => l.ultima_sync).find(Boolean)

  const correr = async (fazer: () => Promise<void>, falhou: string) => {
    setOcupado(true)
    try {
      await fazer()
    } catch {
      mostrar(falhou)
    } finally {
      setOcupado(false)
    }
  }

  const pessoal = (k: 'nuno' | 'rita') => {
    const l = de(k)
    const meu = d.eu === k
    const nome = d.nomes[k]
    return (
      <Interruptor
        key={k}
        rotulo={`Google · ${nome}`}
        descricao={
          <span className={cn(l?.erro && 'text-warn font-semibold')}>
            {textoLigacao(l)}
            {!meu && !l?.ligado && ` · só ${k === 'rita' ? 'a' : 'o'} ${nome} pode ligar`}
          </span>
        }
        ativo={!!l?.ligado}
        desativado={!meu || ocupado}
        aoMudar={(ligar) =>
          void correr(
            ligar ? c.ligar : c.desligar,
            ligar ? 'Não foi possível abrir a Google.' : 'Não foi possível desligar.',
          )
        }
      />
    )
  }

  return (
    <>
      <Seccao titulo="Calendários">
        <div className="rounded-cartao border-line bg-surf divide-line divide-y border px-4 [&>label]:py-2">
          {pessoal('nuno')}
          {pessoal('rita')}
          <Interruptor
            rotulo="«Casa»"
            descricao={
              casa
                ? `Partilhado · através da conta ${casa.chave === 'rita' ? 'da' : 'do'} ${d.nomes[casa.chave]}`
                : `Liga primeiro a conta do ${d.nomes.nuno}`
            }
            ativo={!!casa && c.interruptores.casa}
            desativado={!casa || ocupado}
            aoMudar={(v) =>
              void correr(() => c.definirInterruptor('casa', v), 'Não foi possível gravar.')
            }
          />
        </div>
        {casa && (
          <div className="mt-2 flex items-center gap-2">
            <p className="text-muted flex-1 text-sm">
              {leitura
                ? `«Casa» lido às ${horaCurta(new Date(leitura))}. Lê sozinho a cada 15 minutos.`
                : 'O «Casa» é lido a cada 15 minutos.'}
            </p>
            <Button
              size="sm"
              variant="contorno"
              disabled={ocupado}
              onClick={() =>
                void correr(async () => {
                  await c.sincronizar()
                  mostrar('A ler o «Casa»…')
                }, 'Não foi possível atualizar.')
              }
            >
              <RefreshCw aria-hidden />
              Atualizar
            </Button>
          </div>
        )}
      </Seccao>

      <Seccao titulo="O que vai para o calendário">
        <div className="rounded-cartao border-line bg-surf divide-line divide-y border px-4 [&>label]:py-2">
          {O_QUE_VAI.map((o) => (
            <Interruptor
              key={o.chave}
              rotulo={o.rotulo}
              descricao={o.descricao}
              ativo={c.interruptores[o.chave]}
              desativado={ocupado}
              aoMudar={(v) =>
                void correr(() => c.definirInterruptor(o.chave, v), 'Não foi possível gravar.')
              }
            />
          ))}
        </div>
        <p className="text-muted mt-2 text-sm">
          Iguais para os dois. O que é do {d.nomes.nuno} vai para o Google dele, o da {d.nomes.rita}{' '}
          para o dela, e o que é de ambos ou de qualquer um para o «Casa».
        </p>
      </Seccao>
    </>
  )
}
