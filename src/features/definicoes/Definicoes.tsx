import { Link } from 'react-router'
import { CalendarDays, Check, ChevronRight, LogOut } from 'lucide-react'
import { Pagina, Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { useTema } from '@/core/tema/store'
import { IDS_TEMA, TEMAS, type Modo } from '@/core/tema/temas'
import { usePessoas } from '@/core/pessoas/pessoas'
import { sair, useSessao } from '@/core/supabase/sessao-contexto'
import { cn } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/core/supabase/cliente'
import { Pausas } from './Pausas'
import { Notificacoes } from './Notificacoes'
import { AutocolantesNfc } from './AutocolantesNfc'
import { CopiaSeguranca } from './CopiaSeguranca'
import { OPCIONAIS } from '@/core/funcionalidades'

/** Limite do plano gratuito do Supabase Storage (secção 10). */
const LIMITE_FOTOS = 1024 ** 3

/** Espaço usado pelas fotografias (secção 10). */
function EspacoFotos() {
  const espaco = useQuery({
    queryKey: ['espaco-fotos'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('espaco_fotos')
      if (error) throw error
      return Number(data)
    },
  })
  const mb = (b: number) => (b / 1024 ** 2).toLocaleString('pt-PT', { maximumFractionDigits: 1 })
  return (
    <Seccao titulo="Fotografias">
      <p className="rounded-cartao border-line bg-surf border p-4">
        {espaco.data === undefined
          ? espaco.isError
            ? 'Não foi possível ler o espaço usado.'
            : 'A calcular…'
          : `${mb(espaco.data)} MB usados de ${mb(LIMITE_FOTOS)} MB`}
      </p>
    </Seccao>
  )
}

const MODOS: { valor: Modo; rotulo: string }[] = [
  { valor: 'claro', rotulo: 'Claro' },
  { valor: 'escuro', rotulo: 'Escuro' },
  { valor: 'auto', rotulo: 'Automático' },
]

/** Definições (7.10): tema, modo, pausas, notificações, autocolantes NFC, fotografias e conta. */
export function Definicoes() {
  const { tema, modo, definirTema, definirModo } = useTema()
  const { eu } = usePessoas()
  const { sessao } = useSessao()

  return (
    <Pagina titulo="Definições" voltar="/mais">
      <Seccao titulo="Tema">
        <div role="radiogroup" aria-label="Tema" className="grid grid-cols-4 gap-3">
          {IDS_TEMA.map((id) => {
            const { nome, cores } = TEMAS[id]
            const ativo = tema === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={ativo}
                onClick={() => definirTema(id)}
                className="min-h-toque flex flex-col items-center gap-1.5 text-xs font-semibold"
              >
                <span
                  className={cn(
                    'relative flex size-14 items-center justify-center rounded-[18px] border-2',
                    ativo ? 'border-acc' : 'border-line',
                  )}
                  style={{ background: cores.bg }}
                >
                  <span className="size-7 rounded-full" style={{ background: cores.acc }} />
                  {ativo && (
                    <Check
                      className="bg-acc text-on-acc absolute -top-1.5 -right-1.5 size-5 rounded-full p-0.5"
                      aria-hidden
                    />
                  )}
                </span>
                {nome}
              </button>
            )
          })}
        </div>
      </Seccao>

      <Seccao titulo="Modo">
        <div
          role="radiogroup"
          aria-label="Modo"
          className="border-line bg-surf flex rounded-full border p-1"
        >
          {MODOS.map((m) => (
            <button
              key={m.valor}
              type="button"
              role="radio"
              aria-checked={modo === m.valor}
              onClick={() => definirModo(m.valor)}
              className={cn(
                'min-h-toque flex-1 rounded-full text-sm font-semibold',
                modo === m.valor ? 'bg-acc text-on-acc' : 'text-muted',
              )}
            >
              {m.rotulo}
            </button>
          ))}
        </div>
        <p className="text-muted mt-2 text-sm">No modo escuro usa-se sempre o tema Noite.</p>
      </Seccao>

      <Pausas />

      <Seccao titulo="Calendários">
        <Link
          to="/agenda"
          className="rounded-cartao border-line bg-surf flex min-h-14 items-center gap-3 border px-4 font-semibold"
        >
          <CalendarDays className="text-acc size-5" aria-hidden />
          <span className="flex-1">Ligar ou desligar as contas Google (em Agenda)</span>
          <ChevronRight className="text-muted size-5" aria-hidden />
        </Link>
      </Seccao>

      <Notificacoes />

      {OPCIONAIS.nfc && <AutocolantesNfc />}

      <EspacoFotos />

      <Seccao titulo="Conta">
        <div className="rounded-cartao border-line bg-surf flex items-center gap-3 border p-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{eu?.nome}</p>
            <p className="text-muted truncate text-sm">{sessao?.user.email}</p>
          </div>
          <Button variant="contorno" size="sm" onClick={() => sair()}>
            <LogOut aria-hidden />
            Sair
          </Button>
        </div>
      </Seccao>

      <CopiaSeguranca />
    </Pagina>
  )
}
