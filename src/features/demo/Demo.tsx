import { useState } from 'react'
import { Link } from 'react-router'
import { Baby, CalendarPlus, ChevronLeft, RotateCcw, UserRound, Wifi, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { Pagina } from '@/components/Pagina'
import { dataPorExtenso } from '@/core/datas'
import { dataLocal, somarDias, somarMeses } from '@/core/recorrencia'
import { BotaoAdicionar } from '@/app/BotaoAdicionar'
import { Folhas } from '@/app/Folhas'
import { ContextoNavegacao, type Destino } from '@/app/navegacao'
import { Hoje } from '@/features/hoje/Hoje'
import { Tarefas } from '@/features/tarefas/Tarefas'
import { Compras } from '@/features/compras/Compras'
import { Agenda } from '@/features/agenda/Agenda'
import { Receitas } from '@/features/receitas/Receitas'
import { Bebe, type Separador } from '@/features/bebe/Bebe'
import { cn } from '@/lib/utils'
import { Cenarios } from './Cenarios'
import { FonteDemo } from './FonteDemo'
import { agoraDe, useDemo, type EcraDemo } from './store'

const ECRAS: { valor: EcraDemo; rotulo: string }[] = [
  { valor: 'hoje', rotulo: 'Hoje' },
  { valor: 'tarefas', rotulo: 'Tarefas' },
  { valor: 'compras', rotulo: 'Compras' },
  { valor: 'agenda', rotulo: 'Agenda' },
  { valor: 'receitas', rotulo: 'Receitas' },
  { valor: 'bebe', rotulo: 'Bebé' },
  { valor: 'motor', rotulo: 'Motor' },
]

/**
 * Demonstração (pedido do Nuno, 07/12): os ecrãs reais com dados fictícios e um dia simulado.
 * Nada é gravado na base de dados. Sai no Dia 7.
 */
export function Demo() {
  const ecra = useDemo((s) => s.ecra)
  const definirEcra = useDemo((s) => s.definirEcra)
  const [separador, setSeparador] = useState<Separador>('experimentar')
  return (
    <FonteDemo>
      <ContextoNavegacao.Provider
        value={(d: Destino, sep?: string) => {
          if (d === 'bebe') setSeparador((sep as Separador | undefined) ?? 'experimentar')
          definirEcra(d)
        }}
      >
        <BarraDemo />
        {ecra === 'hoje' && <Hoje />}
        {ecra === 'tarefas' && <Tarefas />}
        {ecra === 'compras' && <Compras />}
        {ecra === 'agenda' && <Agenda />}
        {ecra === 'receitas' && <Receitas voltar={null} />}
        {ecra === 'bebe' && <Bebe key={separador} voltar={null} separadorInicial={separador} />}
        {ecra === 'motor' && (
          <Pagina titulo="Motor de datas">
            <Cenarios />
          </Pagina>
        )}
        {['hoje', 'tarefas', 'compras', 'agenda'].includes(ecra) && <BotaoAdicionar />}
        <Folhas />
      </ContextoNavegacao.Provider>
    </FonteDemo>
  )
}

function BarraDemo() {
  const s = useDemo()
  const { mostrar } = useAvisos()
  const hoje = dataLocal(s.hoje)
  const pausaLigada = !!s.pausa && s.pausa.inicio <= s.hoje && s.hoje <= s.pausa.fim

  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-[max(env(safe-area-inset-top),12px)]">
      <div className="rounded-cartao border-acc bg-surf border-2 border-dashed p-3">
        <div className="flex items-center gap-2">
          <Link
            to="/mais"
            className="text-acc min-h-toque -ml-1 inline-flex items-center gap-1 pr-2 text-sm font-semibold"
          >
            <ChevronLeft className="size-5" aria-hidden />
            Mais
          </Link>
          <p className="flex-1 text-right text-sm font-bold">Demonstração · dados fictícios</p>
        </div>

        <div
          role="tablist"
          aria-label="Ecrã"
          className="bg-bg mt-2 grid grid-cols-4 gap-y-1 rounded-[22px] p-1"
        >
          {ECRAS.map((e) => (
            <button
              key={e.valor}
              type="button"
              role="tab"
              aria-selected={s.ecra === e.valor}
              onClick={() => s.definirEcra(e.valor)}
              className={cn(
                'min-h-toque rounded-full text-sm font-semibold',
                s.ecra === e.valor ? 'bg-acc text-on-acc' : 'text-muted',
              )}
            >
              {e.rotulo}
            </button>
          ))}
        </div>

        <details className="mt-2">
          <summary className="min-h-toque flex cursor-pointer items-center text-sm font-semibold">
            Dia simulado: {dataPorExtenso(agoraDe(s))} · {s.hora}
          </summary>
          <div className="mt-1 flex flex-wrap gap-2">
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
            <input
              aria-label="Data simulada"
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
          </div>
          <p className="text-muted mt-2 text-sm">
            As contas com débito direto passam a tratadas às 06:00 do dia de vencimento.
          </p>
        </details>

        <div className="mt-2 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="suave"
            onClick={() => {
              if (s.ecra === 'bebe') return mostrar(s.simularRitaNoite())
              s.simularRita()
              const m = useDemo.getState().simulado
              if (m) mostrar(m)
              s.esquecerSimulado()
            }}
          >
            <UserRound aria-hidden />
            Simular a Rita
          </Button>
          {(s.ecra === 'bebe' || s.ecra === 'hoje') && (
            <Button
              size="sm"
              variant="contorno"
              onClick={() => {
                const nasc = dataLocal(s.nascimento)
                if (hoje < nasc) s.definirAgora(somarDias(nasc, 21), s.hora)
                else s.definirAgora(somarDias(nasc, -10), s.hora)
              }}
            >
              <Baby aria-hidden />
              {hoje < dataLocal(s.nascimento)
                ? 'Ir para 3 semanas depois de nascer'
                : 'Voltar a antes de nascer'}
            </Button>
          )}
          {s.ecra === 'agenda' ? (
            <Button size="sm" variant="contorno" onClick={() => mostrar(s.simularEventoCasa())}>
              <CalendarPlus aria-hidden />
              Evento no «Casa» pelo iPhone
            </Button>
          ) : s.ecra === 'compras' ? (
            <Button size="sm" variant="contorno" onClick={() => s.definirSemRede(!s.semRede)}>
              {s.semRede ? <Wifi aria-hidden /> : <WifiOff aria-hidden />}
              {s.semRede ? 'Voltar a ter rede' : 'Ficar sem rede'}
            </Button>
          ) : (
            <Button
              size="sm"
              variant="contorno"
              onClick={() => (pausaLigada ? s.desligarPausa() : s.ligarPausa(14))}
            >
              {pausaLigada ? 'Desligar Modo bebé' : 'Ligar Modo bebé (2 semanas)'}
            </Button>
          )}
          <Button size="sm" variant="fantasma" onClick={s.repor}>
            <RotateCcw aria-hidden />
            Repor
          </Button>
        </div>
      </div>
    </div>
  )
}
