import { useState, type ReactNode } from 'react'
import { Folha } from '@/components/Folha'
import { CampoFoto } from '@/components/Foto'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import {
  hojeEmLisboa,
  janelaPorDefeito,
  type Periodicidade,
  type Quem,
  type TipoItem,
} from '@/core/recorrencia'
import type { CamposItem } from '@/core/dados/tipos'
import { cn } from '@/lib/utils'
import {
  calendarioPorDefeito,
  deCampos,
  JANELAS,
  paraCampos,
  ETIQUETA_BEBE,
  resumo,
  validar,
  type Formulario,
} from './formulario'

const TIPOS: { valor: TipoItem; rotulo: string }[] = [
  { valor: 'tarefa', rotulo: 'Tarefa' },
  { valor: 'conta', rotulo: 'Conta' },
  { valor: 'agendamento', rotulo: 'Agendamento' },
]
const REPETE: { valor: Periodicidade; rotulo: string }[] = [
  { valor: 'unica', rotulo: 'Não repete' },
  { valor: 'semanal', rotulo: 'Semanal' },
  { valor: 'mensal', rotulo: 'Mensal' },
  { valor: 'trimestral', rotulo: 'Trimestral' },
  { valor: 'semestral', rotulo: 'Semestral' },
  { valor: 'anual', rotulo: 'Anual' },
  { valor: 'personalizada', rotulo: 'Personalizada' },
]

/** Formulário "Nova tarefa" e edição (secção 7.1). */
export function FormularioTarefa({
  inicial,
  id,
  aoFechar,
}: {
  inicial: Partial<CamposItem>
  id?: string
  aoFechar: () => void
}) {
  const d = useDados()
  const { mostrar } = useAvisos()
  const hoje = hojeEmLisboa(d.agora())
  const original = id ? d.itens.find((i) => i.id === id) : undefined
  const [f, setF] = useState<Formulario>(() => deCampos(inicial, hoje))
  const [erro, setErro] = useState<string | null>(null)
  const [aGravar, setAGravar] = useState(false)

  const mudar = (campos: Partial<Formulario>) =>
    setF((a) => {
      const n = { ...a, ...campos }
      // Valores por defeito seguem o tipo e a periodicidade, até a pessoa mexer neles.
      if ('repete' in campos) n.janela_dias = janelaPorDefeito(n.repete)
      if ('tipo' in campos || 'repete' in campos || 'modo' in campos)
        n.para_calendario = calendarioPorDefeito(n.tipo, n.repete, n.modo)
      if ('tipo' in campos && n.tipo === 'agendamento' && n.quem === 'qualquer') n.quem = 'ambos'
      if ('tipo' in campos && n.tipo !== 'agendamento' && n.quem === 'ambos') n.quem = 'qualquer'
      return n
    })

  const gravar = async () => {
    const problema = validar(f)
    if (problema) return setErro(problema)
    setAGravar(true)
    try {
      await d.guardarItem(paraCampos(f, d.eu, original), id)
      mostrar(id ? 'Alterações gravadas' : `${f.titulo.trim()}: criado`)
      aoFechar()
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    } finally {
      setAGravar(false)
    }
  }

  const agendamento = f.tipo === 'agendamento'
  const quemOpcoes: { valor: Quem; rotulo: string }[] = agendamento
    ? [
        { valor: 'nuno', rotulo: d.nomes.nuno },
        { valor: 'rita', rotulo: d.nomes.rita },
        { valor: 'ambos', rotulo: 'Ambos' },
      ]
    : [
        { valor: 'nuno', rotulo: d.nomes.nuno },
        { valor: 'rita', rotulo: d.nomes.rita },
        { valor: 'qualquer', rotulo: 'Qualquer um' },
        { valor: 'alternar', rotulo: 'Alternar' },
      ]

  return (
    <Folha
      aberta
      aoFechar={aoFechar}
      titulo={id ? 'Editar' : agendamento ? 'Novo agendamento' : 'Nova tarefa'}
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <Campo rotulo="O quê" id="f-titulo">
          <input
            id="f-titulo"
            value={f.titulo}
            onChange={(e) => mudar({ titulo: e.target.value })}
            className={entrada}
            autoComplete="off"
          />
        </Campo>

        <Escolha rotulo="Tipo" opcoes={TIPOS} valor={f.tipo} aoMudar={(tipo) => mudar({ tipo })} />

        {!agendamento && (
          <>
            <Escolha
              rotulo="Repete"
              opcoes={REPETE}
              valor={f.repete}
              aoMudar={(repete) => mudar({ repete })}
            />
            {f.repete === 'personalizada' && (
              <Campo
                rotulo="Regra (RRULE)"
                id="f-rrule"
                ajuda="Ex.: FREQ=WEEKLY;INTERVAL=2 (de 2 em 2 semanas)."
              >
                <input
                  id="f-rrule"
                  value={f.rrule}
                  onChange={(e) => mudar({ rrule: e.target.value })}
                  className={entrada}
                  autoCapitalize="characters"
                />
              </Campo>
            )}
            {f.repete !== 'unica' && (
              <fieldset>
                <legend className={legenda}>A próxima data conta</legend>
                <div className="flex flex-col gap-2">
                  <Opcao
                    ativa={f.modo === 'fixa'}
                    aoEscolher={() => mudar({ modo: 'fixa' })}
                    titulo="Data fixa"
                    texto="Segue o calendário, mesmo que haja atraso (ex.: todo o dia 6)."
                  />
                  <Opcao
                    ativa={f.modo === 'depois_feita'}
                    aoEscolher={() => mudar({ modo: 'depois_feita' })}
                    titulo="Depois de feita"
                    texto="Conta a partir do dia em que foi tratada (ex.: 6 meses depois de mudar o filtro)."
                  />
                </div>
              </fieldset>
            )}
          </>
        )}

        <div className="flex gap-3">
          <Campo
            rotulo={f.repete === 'unica' || agendamento ? 'Quando' : 'Próxima data'}
            id="f-data"
            className="flex-1"
          >
            <input
              id="f-data"
              type="date"
              value={f.data}
              onChange={(e) => mudar({ data: e.target.value })}
              className={entrada}
            />
          </Campo>
          {agendamento && (
            <Campo rotulo="Hora" id="f-hora" className="w-32">
              <input
                id="f-hora"
                type="time"
                value={f.hora}
                onChange={(e) => mudar({ hora: e.target.value })}
                className={entrada}
              />
            </Campo>
          )}
        </div>

        {agendamento && (
          <div className="flex gap-3">
            <Campo rotulo="Duração (min)" id="f-duracao" className="w-36">
              <input
                id="f-duracao"
                inputMode="numeric"
                value={f.duracao_min}
                onChange={(e) => mudar({ duracao_min: e.target.value.replace(/\D/g, '') })}
                className={entrada}
              />
            </Campo>
            <Campo rotulo="Local" id="f-local" className="flex-1">
              <input
                id="f-local"
                value={f.local}
                onChange={(e) => mudar({ local: e.target.value })}
                className={entrada}
              />
            </Campo>
          </div>
        )}

        <Escolha
          rotulo={agendamento ? 'Quem' : 'Quem trata'}
          opcoes={quemOpcoes}
          valor={f.quem}
          aoMudar={(quem) => mudar({ quem })}
        />

        {!agendamento && (
          <fieldset>
            <legend className={legenda}>Aparece na página Hoje</legend>
            <Interruptor
              rotulo="Mostrar em Hoje"
              ativo={f.aparece_hoje}
              aoMudar={(aparece_hoje) => mudar({ aparece_hoje })}
            />
            {f.aparece_hoje && (
              <select
                aria-label="Quando começa a aparecer"
                value={f.janela_dias}
                onChange={(e) => mudar({ janela_dias: Number(e.target.value) })}
                className={cn(entrada, 'mt-2')}
              >
                {JANELAS.map((j) => (
                  <option key={j.valor} value={j.valor}>
                    {j.rotulo}
                  </option>
                ))}
              </select>
            )}
          </fieldset>
        )}

        {f.tipo === 'conta' && (
          <fieldset className="flex flex-col gap-3">
            <legend className={legenda}>Pagamento (opcional)</legend>
            <Campo rotulo="Valor (€)" id="f-valor">
              <input
                id="f-valor"
                inputMode="decimal"
                value={f.valor}
                onChange={(e) => mudar({ valor: e.target.value })}
                className={entrada}
              />
            </Campo>
            <div className="flex gap-3">
              <Campo rotulo="Entidade" id="f-ent" className="w-28">
                <input
                  id="f-ent"
                  inputMode="numeric"
                  maxLength={5}
                  value={f.mb_entidade}
                  onChange={(e) => mudar({ mb_entidade: e.target.value.replace(/\D/g, '') })}
                  className={entrada}
                />
              </Campo>
              <Campo rotulo="Referência" id="f-ref" className="flex-1">
                <input
                  id="f-ref"
                  inputMode="numeric"
                  value={f.mb_referencia}
                  onChange={(e) => mudar({ mb_referencia: e.target.value.replace(/[^\d ]/g, '') })}
                  className={entrada}
                />
              </Campo>
            </div>
            <Campo rotulo="Link de pagamento" id="f-link">
              <input
                id="f-link"
                type="url"
                value={f.link_pagamento}
                onChange={(e) => mudar({ link_pagamento: e.target.value })}
                className={entrada}
              />
            </Campo>
            <div>
              <p className={legenda}>Fotografia da fatura</p>
              <CampoFoto
                modulo="contas"
                caminho={f.foto_fatura_path}
                aoMudar={(foto_fatura_path) => mudar({ foto_fatura_path })}
                alt={`Fatura de ${f.titulo || 'conta'}`}
              />
            </div>
            <Interruptor
              rotulo="Débito direto"
              ativo={f.debito_direto}
              aoMudar={(debito_direto) => mudar({ debito_direto })}
            />
          </fieldset>
        )}

        {agendamento && (
          <Interruptor
            rotulo="Consulta do bebé"
            descricao="Aparece em Bebé › Saúde"
            ativo={f.etiquetas.includes(ETIQUETA_BEBE)}
            aoMudar={(bebe) =>
              mudar({
                etiquetas: bebe
                  ? [...f.etiquetas, ETIQUETA_BEBE]
                  : f.etiquetas.filter((e) => e !== ETIQUETA_BEBE),
              })
            }
          />
        )}
        {!agendamento && (
          <Interruptor
            rotulo="Essencial (não entra em pausa no Modo bebé)"
            ativo={f.essencial}
            aoMudar={(essencial) => mudar({ essencial })}
          />
        )}
        <Interruptor
          rotulo="Vai para o calendário"
          ativo={f.para_calendario}
          aoMudar={(para_calendario) => mudar({ para_calendario })}
        />

        <Campo rotulo="Notas" id="f-notas">
          <textarea
            id="f-notas"
            rows={3}
            value={f.notas}
            onChange={(e) => mudar({ notas: e.target.value })}
            className={cn(entrada, 'py-2')}
          />
        </Campo>

        <p className="bg-soft rounded-2xl p-3 text-sm font-semibold">{resumo(f, d.nomes)}</p>
        {erro && (
          <p role="alert" className="text-warn text-sm font-semibold">
            {erro}
          </p>
        )}
        <Button type="submit" size="lg" disabled={aGravar}>
          {id ? 'Gravar' : 'Criar'}
        </Button>
      </form>
    </Folha>
  )
}

export const entrada = 'min-h-toque border-line bg-surf w-full rounded-xl border px-3 text-[16px]'
export const legenda = 'text-muted mb-2 text-[13px] font-bold tracking-wide uppercase'

export function Campo({
  rotulo,
  id,
  ajuda,
  className,
  children,
}: {
  rotulo: string
  id: string
  ajuda?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={cn(legenda, 'block')}>
        {rotulo}
      </label>
      {children}
      {ajuda && <p className="text-muted mt-1 text-sm">{ajuda}</p>}
    </div>
  )
}

export function Escolha<T extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
}: {
  rotulo: string
  opcoes: { valor: T; rotulo: string }[]
  valor: T
  aoMudar: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className={legenda}>{rotulo}</legend>
      <div role="radiogroup" aria-label={rotulo} className="flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={valor === o.valor}
            onClick={() => aoMudar(o.valor)}
            className={cn(
              'min-h-toque rounded-full border px-4 text-sm font-semibold',
              valor === o.valor ? 'bg-acc text-on-acc border-acc' : 'border-line bg-surf text-ink',
            )}
          >
            {o.rotulo}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Opcao({
  ativa,
  aoEscolher,
  titulo,
  texto,
}: {
  ativa: boolean
  aoEscolher: () => void
  titulo: string
  texto: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={ativa}
      onClick={aoEscolher}
      className={cn(
        'rounded-2xl border p-3 text-left',
        ativa ? 'border-acc bg-soft' : 'border-line bg-surf',
      )}
    >
      <span className="block font-bold">{titulo}</span>
      <span className="text-muted block text-sm">{texto}</span>
    </button>
  )
}

export function Interruptor({
  rotulo,
  descricao,
  ativo,
  desativado,
  aoMudar,
}: {
  rotulo: string
  descricao?: ReactNode
  ativo: boolean
  desativado?: boolean
  aoMudar: (v: boolean) => void
}) {
  return (
    <label
      className={cn(
        'min-h-toque flex items-center gap-3',
        desativado ? 'cursor-not-allowed' : 'cursor-pointer',
      )}
    >
      <span className="flex-1">
        <span className="block text-[15px] font-semibold">{rotulo}</span>
        {descricao && <span className="text-muted block text-sm">{descricao}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={ativo}
        disabled={desativado}
        onChange={(e) => aoMudar(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          'peer-focus-visible:outline-acc relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
          ativo ? 'bg-acc' : 'bg-line',
          desativado && 'opacity-50',
        )}
      >
        <span
          className={cn(
            'bg-surf absolute top-0.5 size-6 rounded-full shadow transition-transform',
            ativo ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </span>
    </label>
  )
}
