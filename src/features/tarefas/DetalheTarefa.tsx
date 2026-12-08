import { useState } from 'react'
import { Check, ChevronsRight, Nfc, Pencil, Plus, Trash2, X } from 'lucide-react'
import { Folha } from '@/components/Folha'
import { FotoGuardada } from '@/components/Foto'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { textoDestino } from '@/core/calendario/destino'
import {
  dataLocal,
  diaMes,
  hojeEmLisboa,
  textoPeriodicidade,
  textoQuem,
  textoTratado,
  textoUltimaVez,
  tratadoRecente,
  estado,
} from '@/core/recorrencia'
import { useFolhas } from '@/app/folhas'
import { cn } from '@/lib/utils'
import { useAcoesTarefa } from './acoes'
import { JANELAS } from './formulario'
import { entrada } from './FormularioTarefa'
import { textoMb, textoModo } from './textos'
import { horaBonita, textoEstado } from './vista'
import { OPCIONAIS } from '@/core/funcionalidades'

/** Detalhe de uma tarefa, conta ou agendamento (secção 7.1). */
export function DetalheTarefa({ id, aoFechar }: { id: string; aoFechar: () => void }) {
  const d = useDados()
  const { mostrar } = useAvisos()
  const { tratar, adiar } = useAcoesTarefa()
  const { abrirFormulario } = useFolhas()
  const [confirmar, setConfirmar] = useState(false)
  const [novoPasso, setNovoPasso] = useState('')
  const item = d.itens.find((i) => i.id === id)
  if (!item) return null

  const agora = d.agora()
  const hoje = hojeEmLisboa(agora)
  const est = estado(item, hoje, d.pausas)
  const conclusoes = d.conclusoes
    .filter((c) => c.item_id === id && !c.desfeita)
    .sort((a, b) => (a.feita_em < b.feita_em ? 1 : -1))
  const recente = tratadoRecente(conclusoes, agora)
  const passos = d.subpassos.filter((s) => s.item_id === id).sort((a, b) => a.ordem - b.ordem)
  const tags = !OPCIONAIS.nfc ? [] : d.nfc.filter((n) => n.item_id === id)
  const agendamento = item.tipo === 'agendamento'
  const pode = !agendamento && est.estado !== 'concluida' && est.estado !== 'em_pausa'

  const linhas: [string, string][] = [
    ['Tipo', agendamento ? 'Agendamento' : item.tipo === 'conta' ? 'Conta' : 'Tarefa'],
    ...(agendamento
      ? ([
          [
            'Quando',
            `${item.proxima_data ? diaMes(dataLocal(item.proxima_data)) : ''}${item.hora ? ` · ${horaBonita(item.hora)}` : ''}`,
          ],
          ...(item.duracao_min ? [['Duração', `${item.duracao_min} min`] as [string, string]] : []),
          ...(item.local ? [['Local', item.local] as [string, string]] : []),
        ] as [string, string][])
      : ([
          ['Repete', textoPeriodicidade(item.periodicidade)],
          ...(item.periodicidade !== 'unica'
            ? [['A próxima data conta', textoModo(item.modo)] as [string, string]]
            : []),
          ['Quando', textoEstado(est, hoje)],
          [
            'Aparece em Hoje',
            item.aparece_hoje
              ? (JANELAS.find((j) => j.valor === item.janela_dias)?.rotulo ?? '')
              : 'Não',
          ],
          ['Essencial', item.essencial ? 'Sim' : 'Não'],
        ] as [string, string][])),
    [agendamento ? 'Quem' : 'Quem trata', textoQuem(item, d.nomes)],
    ['Calendário', item.para_calendario ? textoDestino(item.quem) : 'Não vai'],
    ...(item.valor != null
      ? [['Valor', `${item.valor.toFixed(2).replace('.', ',')} €`] as [string, string]]
      : []),
    ...(item.debito_direto ? [['Débito direto', 'Sim'] as [string, string]] : []),
  ]

  const apagar = async () => {
    try {
      await d.apagarItem(id)
      mostrar(`${item.titulo}: apagado`)
      aoFechar()
    } catch {
      mostrar('Não foi possível apagar. Tenta outra vez.')
    }
  }

  return (
    <Folha aberta aoFechar={aoFechar} titulo={item.titulo}>
      {recente && (
        <p className="text-acc mb-3 text-sm font-semibold">{textoTratado(recente, d.nomes)}</p>
      )}

      {pode && (
        <div className="mb-4 flex flex-wrap gap-2">
          <Button onClick={() => void tratar(item).then(aoFechar)}>
            <Check aria-hidden />
            Tratado
          </Button>
          <Button variant="contorno" onClick={() => void adiar(item, 1)}>
            <ChevronsRight aria-hidden />
            Adiar 1 dia
          </Button>
          <Button variant="contorno" onClick={() => void adiar(item, 7)}>
            Adiar 1 semana
          </Button>
        </div>
      )}

      <dl className="rounded-cartao border-line bg-surf divide-line divide-y border">
        {linhas.map(([k, v]) => (
          <div key={k} className="flex min-h-11 items-center gap-3 px-4 py-2">
            <dt className="text-muted w-40 shrink-0 text-sm">{k}</dt>
            <dd className="text-[15px] font-semibold">{v}</dd>
          </div>
        ))}
        {item.mb_referencia && (
          <div className="flex min-h-11 items-center gap-3 px-4 py-2">
            <dt className="text-muted w-40 shrink-0 text-sm">Pagamento</dt>
            <dd className="text-[15px] font-semibold">
              {textoMb(item.mb_entidade, item.mb_referencia)}
            </dd>
          </div>
        )}
        {item.link_pagamento && (
          <div className="flex min-h-11 items-center gap-3 px-4 py-2">
            <dt className="sr-only">Link de pagamento</dt>
            <dd>
              <a
                href={item.link_pagamento}
                target="_blank"
                rel="noreferrer"
                className="text-acc min-h-toque inline-flex items-center font-semibold underline"
              >
                Abrir link de pagamento
              </a>
            </dd>
          </div>
        )}
      </dl>

      {item.foto_fatura_path && (
        <FotoGuardada
          caminho={item.foto_fatura_path}
          alt={`Fatura de ${item.titulo}`}
          className="mt-4 w-full rounded-[18px]"
        />
      )}

      {item.notas && (
        <section className="mt-4">
          <h3 className={titulo}>Notas</h3>
          <p className="whitespace-pre-wrap">{item.notas}</p>
        </section>
      )}

      {!agendamento && (
        <section className="mt-4">
          <h3 className={titulo}>Subpassos</h3>
          <ul className="flex flex-col">
            {passos.map((p) => (
              <li key={p.id} className="flex items-center gap-1">
                <label className="min-h-toque flex flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={p.feito}
                    onChange={(e) => void d.marcarSubpasso(p.id, e.target.checked)}
                    className="accent-acc size-5"
                  />
                  <span className={cn(p.feito && 'text-muted line-through')}>{p.texto}</span>
                </label>
                <button
                  type="button"
                  aria-label={`Apagar ${p.texto}`}
                  onClick={() => void d.apagarSubpasso(p.id)}
                  className="text-muted flex size-11 items-center justify-center"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <form
            className="mt-1 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!novoPasso.trim()) return
              void d.adicionarSubpasso(id, novoPasso.trim())
              setNovoPasso('')
            }}
          >
            <input
              aria-label="Novo subpasso"
              placeholder="Novo subpasso"
              value={novoPasso}
              onChange={(e) => setNovoPasso(e.target.value)}
              className={entrada}
            />
            <Button type="submit" variant="suave" size="icon" aria-label="Acrescentar subpasso">
              <Plus aria-hidden />
            </Button>
          </form>
        </section>
      )}

      {!agendamento && (
        <section className="mt-4">
          <h3 className={titulo}>Histórico</h3>
          {conclusoes.length === 0 ? (
            <p className="text-muted">Ainda não foi tratada.</p>
          ) : (
            <ul className="text-[15px]">
              {conclusoes.slice(0, 12).map((c) => (
                <li key={c.id} className="py-1">
                  {textoUltimaVez(c, d.nomes).replace('Última vez: ', '')}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tags.length > 0 && (
        <section className="mt-4">
          <h3 className={titulo}>Autocolantes NFC</h3>
          <ul>
            {tags.map((t) => (
              <li key={t.id} className="flex min-h-11 items-center gap-2">
                <Nfc className="text-acc size-5" aria-hidden />
                <span className="font-semibold">{t.sitio ?? t.slug}</span>
                <span className="text-muted text-sm">/t/{t.slug}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button variant="contorno" onClick={() => abrirFormulario(item, item.id)}>
          <Pencil aria-hidden />
          Editar
        </Button>
        {confirmar ? (
          <>
            <Button variant="aviso" onClick={() => void apagar()}>
              <Trash2 aria-hidden />
              Apagar de vez
            </Button>
            <Button variant="fantasma" onClick={() => setConfirmar(false)}>
              Cancelar
            </Button>
          </>
        ) : (
          <Button variant="fantasma" className="text-warn" onClick={() => setConfirmar(true)}>
            <Trash2 aria-hidden />
            Apagar
          </Button>
        )}
      </div>
    </Folha>
  )
}

const titulo = 'text-muted mb-2 text-[13px] font-bold tracking-wide uppercase'
