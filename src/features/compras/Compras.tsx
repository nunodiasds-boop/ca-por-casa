import { useState } from 'react'
import { Check, CloudOff, Plus, Star, X } from 'lucide-react'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { useDados } from '@/core/dados/contexto'
import type { CompraItem, Seccao as SeccaoCompra } from '@/core/dados/tipos'
import { SECCOES } from './seccoes'
import { cn } from '@/lib/utils'

const normal = (s: string) =>
  s.trim().toLocaleLowerCase('pt-PT').normalize('NFD').replace(/\p{M}/gu, '')

/** Compras partilhadas, em tempo real e sem rede (secção 7.2). */
export function Compras() {
  const { compras, receitas } = useDados()
  const [nome, setNome] = useState('')
  const [quantidade, setQuantidade] = useState('')
  const [seccao, setSeccao] = useState<SeccaoCompra>('outros')

  const naLista = compras.itens.filter((c) => c.na_lista)
  // Ingredientes de receitas ficam na secção "Receitas · nome" (secção 7.2).
  const nomeReceita = new Map(receitas.lista.map((r) => [r.id, r.titulo]))
  const daReceita = (c: CompraItem) =>
    c.origem_receita_id ? nomeReceita.get(c.origem_receita_id) : undefined
  const grupoReceitas = [
    ...new Set(naLista.flatMap((c) => (daReceita(c) ? [c.origem_receita_id!] : []))),
  ]
    .map((id) => ({ id, titulo: nomeReceita.get(id)! }))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt'))
  const ordenar = (a: CompraItem, b: CompraItem) =>
    Number(a.riscado) - Number(b.riscado) || a.nome.localeCompare(b.nome, 'pt')
  const despensa = compras.itens
    .filter((c) => c.frequente && !c.na_lista)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))
  const riscados = naLista.filter((c) => c.riscado).length
  const sugestoes = nome.trim()
    ? despensa.filter((c) => normal(c.nome).includes(normal(nome))).slice(0, 4)
    : []

  const acrescentar = () => {
    if (!nome.trim()) return
    compras.adicionar({ nome, seccao, quantidade })
    setNome('')
    setQuantidade('')
  }

  return (
    <Pagina titulo="Compras">
      {(!compras.online || compras.pendentes > 0) && (
        <p
          role="status"
          className="bg-soft mb-3 flex min-h-11 items-center gap-2 rounded-2xl px-3 text-sm font-semibold"
        >
          <CloudOff className="size-5 shrink-0" aria-hidden />
          {compras.online
            ? 'A enviar alterações…'
            : `Sem rede. A lista está guardada neste telemóvel${compras.pendentes ? ' e as alterações seguem quando a ligação voltar' : ''}.`}
        </p>
      )}

      <form
        className="rounded-cartao border-line bg-surf border p-3"
        onSubmit={(e) => {
          e.preventDefault()
          acrescentar()
        }}
      >
        <div className="flex gap-2">
          <label htmlFor="compra-nome" className="sr-only">
            Acrescentar às compras
          </label>
          <input
            id="compra-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Acrescentar…"
            autoComplete="off"
            className="min-h-toque border-line bg-bg min-w-0 flex-1 rounded-xl border px-3 text-[16px]"
          />
          <Button type="submit" size="icon" aria-label="Acrescentar" disabled={!nome.trim()}>
            <Plus aria-hidden />
          </Button>
        </div>
        {nome.trim() && (
          <div className="mt-2 flex gap-2">
            <input
              aria-label="Quantidade (opcional)"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              placeholder="Quantidade"
              className="min-h-toque border-line bg-bg w-28 rounded-xl border px-3 text-[16px]"
            />
            <select
              aria-label="Secção"
              value={seccao}
              onChange={(e) => setSeccao(e.target.value as SeccaoCompra)}
              className="min-h-toque border-line bg-bg flex-1 rounded-xl border px-3 text-[16px]"
            >
              {SECCOES.map((s) => (
                <option key={s.valor} value={s.valor}>
                  {s.rotulo}
                </option>
              ))}
            </select>
          </div>
        )}
        {sugestoes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {sugestoes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  compras.aAcabar(s.id)
                  setNome('')
                }}
                className="bg-soft text-ink min-h-toque rounded-full px-4 text-sm font-semibold"
              >
                {s.nome}
              </button>
            ))}
          </div>
        )}
      </form>

      {naLista.length === 0 && (
        <div className="mt-6">
          <Cartao>
            <p className="text-muted">A lista está vazia.</p>
          </Cartao>
        </div>
      )}

      {SECCOES.map((s) => {
        const daSeccao = naLista.filter((c) => c.seccao === s.valor && !daReceita(c)).sort(ordenar)
        if (!daSeccao.length) return null
        return (
          <Seccao key={s.valor} titulo={s.rotulo}>
            <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
              {daSeccao.map((c) => (
                <LinhaCompra key={c.id} c={c} />
              ))}
            </ul>
          </Seccao>
        )
      })}

      {grupoReceitas.map((r) => (
        <Seccao key={r.id} titulo={`Receitas · ${r.titulo}`}>
          <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
            {naLista
              .filter((c) => c.origem_receita_id === r.id)
              .sort(ordenar)
              .map((c) => (
                <LinhaCompra key={c.id} c={c} />
              ))}
          </ul>
        </Seccao>
      ))}

      {riscados > 0 && (
        <Button variant="contorno" className="mt-4 w-full" onClick={compras.limparRiscados}>
          Limpar riscados
        </Button>
      )}

      {despensa.length > 0 && (
        <Seccao titulo="Despensa">
          <ul className="rounded-cartao border-line bg-surf divide-line divide-y overflow-hidden border">
            {despensa.map((c) => (
              <li key={c.id} className="flex min-h-14 items-center gap-2 pr-2 pl-4">
                <span className="flex-1 font-semibold">{c.nome}</span>
                <Button size="sm" variant="suave" onClick={() => compras.aAcabar(c.id)}>
                  Está a acabar
                </Button>
                <button
                  type="button"
                  aria-label={`Tirar ${c.nome} da despensa`}
                  onClick={() => compras.frequente(c.id, false)}
                  className="text-muted flex size-11 items-center justify-center"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </Seccao>
      )}
    </Pagina>
  )
}

function LinhaCompra({ c }: { c: CompraItem }) {
  const { compras } = useDados()
  return (
    <li className="flex min-h-14 items-center gap-1 pr-1">
      <button
        type="button"
        role="checkbox"
        aria-checked={c.riscado}
        onClick={() => compras.riscar(c.id, !c.riscado)}
        className="flex min-h-14 flex-1 items-center gap-3 pl-4 text-left"
      >
        <span
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-md border-2',
            c.riscado ? 'bg-acc border-acc' : 'border-muted',
          )}
        >
          {c.riscado && <Check className="text-on-acc size-4" aria-hidden />}
        </span>
        <span className={cn('font-semibold', c.riscado && 'text-muted line-through')}>
          {c.nome}
        </span>
        {c.quantidade && <span className="text-muted text-sm">{c.quantidade}</span>}
      </button>
      <button
        type="button"
        aria-pressed={c.frequente}
        aria-label={c.frequente ? `${c.nome} está na despensa` : `Guardar ${c.nome} na despensa`}
        onClick={() => compras.frequente(c.id, !c.frequente)}
        className={cn(
          'flex size-11 items-center justify-center',
          c.frequente ? 'text-acc' : 'text-muted',
        )}
      >
        <Star className={cn('size-5', c.frequente && 'fill-current')} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={`Tirar ${c.nome} da lista`}
        onClick={() => compras.apagar(c.id)}
        className="text-muted flex size-11 items-center justify-center"
      >
        <X className="size-5" aria-hidden />
      </button>
    </li>
  )
}
