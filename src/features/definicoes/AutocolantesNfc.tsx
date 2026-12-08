import { useState } from 'react'
import { Link } from 'react-router'
import { Copy, KeyRound, Nfc, Plus, RotateCcw, ShieldOff } from 'lucide-react'
import { Seccao } from '@/components/Pagina'
import { Folha } from '@/components/Folha'
import { BotaoApagar } from '@/components/BotaoApagar'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { dataLocal, diaMes } from '@/core/recorrencia'
import { slugDe, slugValido, urlAutocolante } from '@/core/nfc/nfc'
import { Campo, entrada, legenda } from '@/features/tarefas/FormularioTarefa'

const URL_NFC = `${(import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '')}/functions/v1/nfc`

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    return false
  }
}

/** Definições › Autocolantes NFC (secção 11): token pessoal, autocolantes e Atalhos do iPhone. */
export function AutocolantesNfc() {
  const d = useDados()
  const { mostrar } = useAvisos()
  const [tokenNovo, setTokenNovo] = useState<string | null>(null)
  const [folha, setFolha] = useState<{ id?: string } | null>(null)
  const nomeItem = (id: string) => d.itens.find((i) => i.id === id)?.titulo ?? 'Tarefa apagada'

  const gerar = async () => {
    try {
      setTokenNovo(await d.autocolantes.gerarToken())
    } catch {
      mostrar('Não foi possível gerar o token. Verifica a ligação.')
    }
  }

  return (
    <Seccao titulo="Autocolantes NFC">
      <ul className="rounded-cartao border-line bg-surf divide-line divide-y border">
        {d.nfc.length === 0 && <li className="text-muted p-4">Ainda não há autocolantes.</li>}
        {d.nfc.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => setFolha({ id: t.id })}
              className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left"
            >
              <Nfc className="text-acc size-5 shrink-0" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{nomeItem(t.item_id)}</span>
                <span className="text-muted block text-sm">
                  {[t.sitio, t.slug].filter(Boolean).join(' · ')}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Button className="mt-2" size="sm" variant="contorno" onClick={() => setFolha({})}>
        <Plus aria-hidden />
        Autocolante
      </Button>

      <div className="rounded-cartao border-line bg-surf mt-4 border p-4">
        <p className="flex items-center gap-2 text-[15px] font-semibold">
          <KeyRound className="text-acc size-5" aria-hidden />O meu token
        </p>
        <p className="text-muted mt-1 text-sm">
          Serve para os Atalhos do iPhone tratarem as tarefas em teu nome. Cada pessoa tem o seu;
          guarda-se só uma impressão dele, por isso só o vês quando o geras.
        </p>
        {tokenNovo && (
          <div className="bg-soft mt-3 rounded-xl p-3">
            <p className="text-sm font-semibold">Copia agora. Não volta a aparecer.</p>
            <p className="mt-1 font-mono text-sm break-all">{tokenNovo}</p>
            <Button
              className="mt-2"
              size="sm"
              onClick={async () =>
                mostrar((await copiar(tokenNovo)) ? 'Token copiado' : 'Não foi possível copiar')
              }
            >
              <Copy aria-hidden />
              Copiar
            </Button>
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {d.autocolantes.token ? (
            <>
              <p className="text-sm">
                Ativo desde {diaMes(dataLocal(d.autocolantes.token.criado_em.slice(0, 10)))}
              </p>
              <Button size="sm" variant="contorno" onClick={() => void gerar()}>
                <RotateCcw aria-hidden />
                Gerar novo
              </Button>
              <Button
                size="sm"
                variant="fantasma"
                onClick={async () => {
                  await d.autocolantes.revogarToken()
                  setTokenNovo(null)
                  mostrar('Token revogado')
                }}
              >
                <ShieldOff aria-hidden />
                Revogar
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => void gerar()}>
              <KeyRound aria-hidden />
              Gerar token
            </Button>
          )}
        </div>
      </div>

      <details className="rounded-cartao border-line bg-surf mt-4 border p-4">
        <summary className="min-h-toque flex cursor-pointer items-center font-semibold">
          Passo a passo: automação nos Atalhos do iPhone
        </summary>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-[15px]">
          <li>
            Abre a app <b>Atalhos</b> › separador <b>Automação</b> › <b>+</b> (ou{' '}
            <b>Nova automação</b>).
          </li>
          <li>
            Escolhe <b>NFC</b> › <b>Ler</b> e encosta o iPhone ao autocolante. Dá-lhe o nome do
            sítio (ex.: «exaustor»).
          </li>
          <li>
            Escolhe <b>Executar imediatamente</b> (e desliga <b>Notificar ao executar</b>) ›{' '}
            <b>Seguinte</b> › <b>Nova automação em branco</b>.
          </li>
          <li>
            Acrescenta a ação <b>Obter conteúdo do URL</b>. Em URL, cola:
            <code className="bg-soft mt-1 block rounded-lg p-2 text-sm break-all">{URL_NFC}</code>
          </li>
          <li>
            Toca na seta da ação: <b>Método</b> = <b>POST</b>; em <b>Cabeçalhos</b>, acrescenta a
            chave <code>Authorization</code> com o valor <code>Bearer </code> seguido do teu token
            (com um espaço depois de Bearer); em <b>Corpo do pedido</b> escolhe <b>JSON</b> e
            acrescenta um campo de <b>Texto</b> com a chave <code>tag</code> e o valor do slug do
            autocolante (ex.: <code>exaustor</code>).
          </li>
          <li>
            Acrescenta <b>Obter valor do dicionário</b> com a chave <code>mensagem</code> e depois{' '}
            <b>Mostrar notificação</b> com o <b>Valor do dicionário</b>.
          </li>
          <li>
            Toca em <b>OK</b>. Encosta o iPhone ao autocolante: aparece «Filtro do exaustor:
            tratado». Uma segunda leitura nos 10 minutos seguintes é ignorada.
          </li>
        </ol>
        <p className="text-muted mt-3 text-sm">
          Sem Atalhos: grava no autocolante o link de cada um (botão «Copiar link») com uma app de
          escrita NFC. Ao encostar, abre a tarefa com o botão «Tratado».
        </p>
      </details>

      {folha && <FormularioAutocolante id={folha.id} aoFechar={() => setFolha(null)} />}
    </Seccao>
  )
}

function FormularioAutocolante({ id, aoFechar }: { id?: string; aoFechar: () => void }) {
  const d = useDados()
  const { mostrar } = useAvisos()
  const original = id ? d.nfc.find((t) => t.id === id) : undefined
  const tarefas = d.itens
    .filter((i) => i.tipo !== 'agendamento' && !i.arquivado)
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt'))
  const [sitio, setSitio] = useState(original?.sitio ?? '')
  const [slug, setSlug] = useState(original?.slug ?? '')
  const [slugMexido, setSlugMexido] = useState(!!original)
  const [itemId, setItemId] = useState(original?.item_id ?? '')
  const [erro, setErro] = useState<string | null>(null)
  const link = slug ? urlAutocolante(window.location.origin, slug) : ''

  const gravar = async () => {
    if (!itemId) return setErro('Escolhe a tarefa.')
    if (!slugValido(slug)) return setErro('O nome curto só pode ter letras, números e hífens.')
    if (d.nfc.some((t) => t.slug === slug && t.id !== id))
      return setErro('Já há um autocolante com este nome curto.')
    try {
      await d.autocolantes.guardar({ slug, item_id: itemId, sitio: sitio.trim() || null }, id)
      mostrar('Autocolante gravado')
      aoFechar()
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    }
  }

  return (
    <Folha aberta aoFechar={aoFechar} titulo={id ? 'Autocolante' : 'Novo autocolante'}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <Campo rotulo="Sítio" id="nfc-sitio" ajuda="Onde está colado (ex.: Exaustor da cozinha)">
          <input
            id="nfc-sitio"
            value={sitio}
            onChange={(e) => {
              setSitio(e.target.value)
              if (!slugMexido) setSlug(slugDe(e.target.value))
            }}
            className={entrada}
            autoComplete="off"
          />
        </Campo>
        <Campo rotulo="Nome curto (slug)" id="nfc-slug" ajuda="Vai no atalho e no link: exaustor">
          <input
            id="nfc-slug"
            value={slug}
            onChange={(e) => {
              setSlugMexido(true)
              setSlug(e.target.value.toLowerCase())
            }}
            className={entrada}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        </Campo>
        <Campo rotulo="Tarefa" id="nfc-item">
          <select
            id="nfc-item"
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className={entrada}
          >
            <option value="">Escolher…</option>
            {tarefas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.titulo}
              </option>
            ))}
          </select>
        </Campo>
        {link && slugValido(slug) && (
          <div>
            <p className={legenda}>Link do autocolante</p>
            <p className="font-mono text-sm break-all">{link}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="contorno"
                onClick={async () =>
                  mostrar((await copiar(link)) ? 'Link copiado' : 'Não foi possível copiar')
                }
              >
                <Copy aria-hidden />
                Copiar link
              </Button>
              {original && (
                <Button type="button" size="sm" variant="suave" asChild>
                  <Link to={`/t/${original.slug}`}>
                    <Nfc aria-hidden />
                    Testar
                  </Link>
                </Button>
              )}
            </div>
          </div>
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
              aviso="Autocolante apagado"
              aoApagar={async () => {
                await d.autocolantes.apagar(id)
                aoFechar()
              }}
            />
          )}
        </div>
      </form>
    </Folha>
  )
}
