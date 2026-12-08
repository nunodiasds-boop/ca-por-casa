import { Check, Plus } from 'lucide-react'
import { Avatar } from '@/components/Avatar'
import { FiltroPessoas } from '@/components/FiltroPessoas'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { useDados } from '@/core/dados/contexto'
import { useFiltroPessoa } from '@/core/pessoas/pessoas'
import {
  hojeEmLisboa,
  textoPeriodicidade,
  textoQuem,
  textoTratado,
  textoUltimaVez,
  tratadoRecente,
  ultimaVez,
  type Periodicidade,
} from '@/core/recorrencia'
import { useFolhas } from '@/app/folhas'
import { cn } from '@/lib/utils'
import { useAcoesTarefa } from './acoes'
import { useFiltroTipo, type FiltroTipo } from './filtros'
import { Etiqueta } from '@/components/Etiqueta'
import { textoMb, textoModo } from './textos'
import { avatarDe, calcularLinhas, porData, textoEstado, type Linha } from './vista'
import { OPCIONAIS } from '@/core/funcionalidades'

const GRUPOS: Periodicidade[] = [
  'semanal',
  'mensal',
  'trimestral',
  'semestral',
  'anual',
  'personalizada',
  'unica',
]
const TIPOS: { valor: FiltroTipo; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'tarefas', rotulo: 'Tarefas' },
  { valor: 'contas', rotulo: 'Contas' },
]

/** Tarefas e contas (secção 7.1). */
export function Tarefas() {
  const d = useDados()
  const { filtro } = useFiltroPessoa()
  const { tipo, definir } = useFiltroTipo()
  const { abrirFormulario } = useFolhas()
  const agora = d.agora()
  const hoje = hojeEmLisboa(agora)

  const linhas = calcularLinhas(d.itens, d.conclusoes, d.pausas, hoje, filtro).filter(
    (l) =>
      l.item.tipo !== 'agendamento' &&
      (tipo === 'todas' || (tipo === 'contas') === (l.item.tipo === 'conta')) &&
      (l.est.estado !== 'concluida' || tratadoRecente(l.conclusoes, agora)),
  )

  return (
    <Pagina titulo="Tarefas">
      <FiltroPessoas />
      <div className="mt-3 flex items-center gap-2">
        <div
          role="radiogroup"
          aria-label="Filtrar por tipo"
          className="border-line bg-surf flex rounded-full border p-1"
        >
          {TIPOS.map((t) => (
            <button
              key={t.valor}
              type="button"
              role="radio"
              aria-checked={tipo === t.valor}
              onClick={() => definir(t.valor)}
              className={cn(
                'min-h-toque rounded-full px-4 text-sm font-semibold',
                tipo === t.valor ? 'bg-acc text-on-acc' : 'text-muted',
              )}
            >
              {t.rotulo}
            </button>
          ))}
        </div>
        <Button size="sm" variant="suave" className="ml-auto" onClick={() => abrirFormulario()}>
          <Plus aria-hidden />
          Nova
        </Button>
      </div>

      {linhas.length === 0 && !d.aCarregar && (
        <div className="mt-6">
          <Cartao>
            <p className="text-muted">Nada por aqui. Toca em + para criar.</p>
          </Cartao>
        </div>
      )}

      {GRUPOS.map((p) => {
        const doGrupo = linhas.filter((l) => l.item.periodicidade === p).sort(porData)
        if (!doGrupo.length) return null
        return (
          <Seccao key={p} titulo={textoPeriodicidade(p)}>
            <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
              {doGrupo.map((l) => (
                <LinhaTarefa key={l.item.id} linha={l} agora={agora} />
              ))}
            </ul>
          </Seccao>
        )
      })}
    </Pagina>
  )
}

function LinhaTarefa({ linha, agora }: { linha: Linha; agora: Date }) {
  const d = useDados()
  const { tratar } = useAcoesTarefa()
  const { abrirDetalhe } = useFolhas()
  const { item, est, conclusoes } = linha
  const hoje = hojeEmLisboa(agora)
  const recente = tratadoRecente(conclusoes, agora)
  const temNfc = OPCIONAIS.nfc && d.nfc.some((n) => n.item_id === item.id)
  const emPausa = est.estado === 'em_pausa'
  const pode = est.estado !== 'concluida' && !emPausa

  return (
    <li className={cn('flex items-start gap-2 py-2 pr-4 pl-1', emPausa && 'opacity-60')}>
      <button
        type="button"
        disabled={!pode}
        onClick={() => void tratar(item)}
        aria-label={`Tratar ${item.titulo}`}
        className="group flex size-11 shrink-0 items-center justify-center rounded-full"
      >
        <span
          className={cn(
            'border-acc flex size-7 items-center justify-center rounded-full border-2',
            !pode && 'border-line',
            est.estado === 'concluida' && 'bg-acc border-acc',
          )}
        >
          <Check
            className={cn(
              'size-4',
              est.estado === 'concluida'
                ? 'text-on-acc'
                : 'text-acc opacity-0 group-active:opacity-100',
            )}
            aria-hidden
          />
        </span>
      </button>
      <button
        type="button"
        onClick={() => abrirDetalhe(item.id)}
        className="min-h-toque min-w-0 flex-1 py-1 text-left"
      >
        <p className="font-bold">{item.titulo}</p>
        {(item.tipo === 'conta' || item.debito_direto || temNfc || emPausa) && (
          <div className="mt-1 flex flex-wrap gap-1">
            {item.tipo === 'conta' && <Etiqueta>Conta</Etiqueta>}
            {item.debito_direto && <Etiqueta>Débito direto</Etiqueta>}
            {temNfc && <Etiqueta>NFC</Etiqueta>}
            {emPausa && <Etiqueta>Em pausa</Etiqueta>}
          </div>
        )}
        <p className="text-muted mt-1 text-sm">
          {textoQuem(item, d.nomes)} ·{' '}
          <span className={cn(est.estado === 'atrasada' && 'text-warn font-semibold')}>
            {textoEstado(est, hoje)}
          </span>
          {item.periodicidade !== 'unica' && ` · ${textoModo(item.modo)}`}
        </p>
        {recente ? (
          <p className="text-acc text-sm font-semibold">{textoTratado(recente, d.nomes)}</p>
        ) : (
          <p className="text-muted text-sm">{textoUltimaVez(ultimaVez(conclusoes), d.nomes)}</p>
        )}
        {item.mb_referencia && (
          <p className="text-muted text-sm">{textoMb(item.mb_entidade, item.mb_referencia)}</p>
        )}
      </button>
      <Avatar quem={avatarDe(item)} tamanho={30} className="mt-2" />
    </li>
  )
}
