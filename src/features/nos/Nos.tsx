import { useState } from 'react'
import { CalendarHeart, Plus } from 'lucide-react'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { Folha } from '@/components/Folha'
import { BotaoApagar, Verificar } from '@/components/BotaoApagar'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import type { RegistoNos, TipoNos } from '@/core/dados/tipos'
import { dataLocal, diaMes, hojeEmLisboa, partes } from '@/core/recorrencia'
import { Campo, entrada } from '@/features/tarefas/FormularioTarefa'
import { cn } from '@/lib/utils'
import { proximaDataEspecial, textoDataEspecial } from './vista'

type FolhaAberta = { tipo: TipoNos; id?: string } | null

/** Nós (secção 7.9): coisas a conversar, decisões tomadas e datas especiais. */
export function Nos({ voltar = '/mais' }: { voltar?: string | null }) {
  const d = useDados()
  const { nos } = d
  const { mostrar } = useAvisos()
  const hoje = hojeEmLisboa(d.agora())
  const [folha, setFolha] = useState<FolhaAberta>(null)
  const [nova, setNova] = useState('')

  const conversas = nos.lista
    .filter((n) => n.tipo === 'conversa')
    .sort((a, b) => Number(a.feito) - Number(b.feito))
  const decisoes = nos.lista
    .filter((n) => n.tipo === 'decisao')
    .sort((a, b) => (b.data ?? b.criado_em).localeCompare(a.data ?? a.criado_em))
  const datas = nos.lista
    .filter((n) => n.tipo === 'data_especial' && n.data)
    .map((n) => ({ n, proxima: proximaDataEspecial(n.data!, hoje) }))
    .sort((a, b) => a.proxima.localeCompare(b.proxima))

  return (
    <Pagina titulo="Nós" voltar={voltar ?? undefined}>
      <Seccao titulo="Coisas a conversar">
        {conversas.length > 0 && (
          <ul className="rounded-cartao border-line bg-surf divide-line mb-2 divide-y border px-3">
            {conversas.map((n) => (
              <li key={n.id} className="flex items-center gap-1">
                <Verificar
                  feito={n.feito}
                  rotulo={n.texto}
                  aoMudar={(f) => void nos.marcar(n.id, f)}
                />
                <button
                  type="button"
                  onClick={() => setFolha({ tipo: 'conversa', id: n.id })}
                  className={cn(
                    'min-h-toque flex-1 py-2 text-left',
                    n.feito && 'text-muted line-through',
                  )}
                >
                  {n.texto}
                </button>
              </li>
            ))}
          </ul>
        )}
        <form
          className="flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!nova.trim()) return
            try {
              await nos.guardar({ tipo: 'conversa', texto: nova.trim(), data: null })
              setNova('')
            } catch {
              mostrar('Não foi possível gravar. Verifica a ligação.')
            }
          }}
        >
          <input
            aria-label="Nova coisa a conversar"
            placeholder="Temos de falar sobre…"
            value={nova}
            onChange={(e) => setNova(e.target.value)}
            className={entrada}
          />
          <Button type="submit" variant="contorno" aria-label="Acrescentar">
            <Plus aria-hidden />
          </Button>
        </form>
      </Seccao>

      <Seccao titulo="Decisões tomadas">
        {decisoes.length === 0 ? (
          <Cartao>
            <p className="text-muted">Ainda não há decisões registadas.</p>
          </Cartao>
        ) : (
          <ul className="mb-2 flex flex-col gap-2">
            {decisoes.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => setFolha({ tipo: 'decisao', id: n.id })}
                  className="rounded-cartao border-line bg-surf w-full border p-3 text-left"
                >
                  {n.data && (
                    <span className="text-muted block text-sm font-semibold">
                      {dataCompleta(n.data)}
                    </span>
                  )}
                  <span className="block whitespace-pre-line">{n.texto}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button
          className="mt-2"
          size="sm"
          variant="contorno"
          onClick={() => setFolha({ tipo: 'decisao' })}
        >
          <Plus aria-hidden />
          Decisão
        </Button>
      </Seccao>

      <Seccao titulo="Datas especiais">
        {datas.length > 0 && (
          <ul className="mb-2 flex flex-col gap-2">
            {datas.map(({ n, proxima }) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => setFolha({ tipo: 'data_especial', id: n.id })}
                  className="rounded-cartao border-line bg-surf flex w-full items-center gap-3 border p-3 text-left"
                >
                  <span className="bg-soft text-acc flex size-11 shrink-0 items-center justify-center rounded-xl">
                    <CalendarHeart className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{n.texto}</span>
                    <span className="text-muted block text-sm">
                      {textoDataEspecial(proxima, hoje)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button size="sm" variant="contorno" onClick={() => setFolha({ tipo: 'data_especial' })}>
          <Plus aria-hidden />
          Data especial
        </Button>
        <p className="text-muted mt-2 text-sm">Repetem todos os anos e vão para o «Casa».</p>
      </Seccao>

      {folha && <FormularioNos {...folha} aoFechar={() => setFolha(null)} />}
    </Pagina>
  )
}

const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]
/** "12 de junho de 2021" */
const dataCompleta = (s: string) => {
  const { ano, mes, dia } = partes(dataLocal(s))
  return `${dia} de ${MESES[mes - 1]} de ${ano}`
}

const TITULOS: Record<TipoNos, string> = {
  conversa: 'Coisa a conversar',
  decisao: 'Decisão',
  data_especial: 'Data especial',
}

function FormularioNos({
  tipo,
  id,
  aoFechar,
}: {
  tipo: TipoNos
  id?: string
  aoFechar: () => void
}) {
  const d = useDados()
  const { mostrar } = useAvisos()
  const original: RegistoNos | undefined = id ? d.nos.lista.find((n) => n.id === id) : undefined
  const [texto, setTexto] = useState(original?.texto ?? '')
  const [data, setData] = useState(
    original?.data ?? (tipo === 'decisao' ? hojeEmLisboa(d.agora()) : ''),
  )
  const [erro, setErro] = useState<string | null>(null)

  const gravar = async () => {
    if (!texto.trim()) return setErro('Escreve o texto.')
    if (tipo === 'data_especial' && !data) return setErro('Escolhe a data.')
    try {
      await d.nos.guardar(
        { tipo, texto: texto.trim(), data: tipo === 'conversa' ? null : data || null },
        id,
      )
      mostrar(id ? 'Alterações gravadas' : 'Gravado')
      aoFechar()
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    }
  }

  return (
    <Folha aberta aoFechar={aoFechar} titulo={TITULOS[tipo]}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <Campo
          rotulo={tipo === 'data_especial' ? 'O quê' : 'Texto'}
          id="n-texto"
          ajuda={tipo === 'data_especial' ? 'Ex.: Aniversário de casamento' : undefined}
        >
          {tipo === 'data_especial' ? (
            <input
              id="n-texto"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              className={entrada}
              autoComplete="off"
            />
          ) : (
            <textarea
              id="n-texto"
              rows={4}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              className={cn(entrada, 'py-2')}
            />
          )}
        </Campo>
        {tipo !== 'conversa' && (
          <Campo
            rotulo="Data"
            id="n-data"
            ajuda={
              tipo === 'data_especial' ? 'A data original (o ano conta para os anos).' : undefined
            }
          >
            <input
              id="n-data"
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
              className={entrada}
            />
          </Campo>
        )}
        {tipo === 'data_especial' && data && (
          <p className="text-muted -mt-2 text-sm">Todos os anos a {diaMes(dataLocal(data))}.</p>
        )}
        {erro && (
          <p role="alert" className="text-warn font-semibold">
            {erro}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="lg">
            Gravar
          </Button>
          {id && (
            <BotaoApagar
              aviso="Apagado"
              aoApagar={async () => {
                await d.nos.apagar(id)
                aoFechar()
              }}
            />
          )}
        </div>
      </form>
    </Folha>
  )
}
