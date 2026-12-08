import { useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Folha } from '@/components/Folha'
import { CampoFoto } from '@/components/Foto'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { hojeEmLisboa } from '@/core/recorrencia'
import type { Marco } from '@/core/dados/tipos'
import { Campo, entrada, legenda } from '@/features/tarefas/FormularioTarefa'
import { cn } from '@/lib/utils'
import { MARCO_NASCEU } from './vista'

/** Registar ou editar um marco: título, data, nota e fotografia. */
export function FormularioMarco({
  marco,
  titulo: tituloInicial,
  aoFechar,
}: {
  marco?: Marco
  titulo?: string
  aoFechar: () => void
}) {
  const { bebe, fotos, agora } = useDados()
  const { mostrar } = useAvisos()
  const nasceu = (marco?.titulo ?? tituloInicial) === MARCO_NASCEU
  const [titulo, setTitulo] = useState(marco?.titulo ?? tituloInicial ?? '')
  const [data, setData] = useState<string>(
    marco?.data ?? (nasceu && bebe.nascimento ? bebe.nascimento : hojeEmLisboa(agora())),
  )
  const [nota, setNota] = useState(marco?.nota ?? '')
  const [foto, setFoto] = useState<string | null>(marco?.foto_path ?? null)
  const [erro, setErro] = useState<string | null>(null)
  const [confirmar, setConfirmar] = useState(false)
  const enviadas = useRef(new Set<string>())

  const limpar = (ficar: string | null) => {
    for (const c of enviadas.current) if (c !== ficar) void fotos.apagar(c)
  }

  const gravar = async () => {
    if (!titulo.trim()) return setErro('Escreve o marco.')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return setErro('Escolhe a data.')
    try {
      await bebe.guardarMarco(
        { titulo: titulo.trim(), data, nota: nota.trim() || null, foto_path: foto },
        marco?.id,
      )
      // O nascimento passa a ser a data verdadeira: as fases das atividades contam a partir dela.
      if (titulo.trim() === MARCO_NASCEU) await bebe.definirNascimento(data)
      limpar(foto)
      if (marco?.foto_path && marco.foto_path !== foto) void fotos.apagar(marco.foto_path)
      mostrar(`${titulo.trim()}: registado`)
      aoFechar()
    } catch {
      setErro('Não foi possível gravar. Verifica a ligação e tenta outra vez.')
    }
  }

  return (
    <Folha
      aberta
      aoFechar={() => {
        limpar(null)
        aoFechar()
      }}
      titulo={marco ? 'Marco' : 'Registar marco'}
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          void gravar()
        }}
      >
        <Campo rotulo="Marco" id="m-titulo">
          <input
            id="m-titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className={entrada}
            autoComplete="off"
          />
        </Campo>
        <Campo rotulo="Data" id="m-data" className="w-48">
          <input
            id="m-data"
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className={entrada}
          />
        </Campo>
        <Campo rotulo="Nota" id="m-nota">
          <textarea
            id="m-nota"
            rows={3}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            className={cn(entrada, 'py-2')}
          />
        </Campo>
        <div>
          <p className={legenda}>Fotografia</p>
          <CampoFoto
            modulo="bebe"
            caminho={foto}
            aoMudar={(c) => {
              if (c) enviadas.current.add(c)
              setFoto(c)
            }}
            alt={titulo || 'Marco'}
          />
        </div>
        {erro && (
          <p role="alert" className="text-warn font-semibold">
            {erro}
          </p>
        )}
        <Button type="submit" size="lg">
          Gravar
        </Button>
        {marco &&
          (confirmar ? (
            <Button
              type="button"
              variant="aviso"
              onClick={async () => {
                await bebe.apagarMarco(marco.id)
                aoFechar()
              }}
            >
              <Trash2 aria-hidden />
              Apagar mesmo
            </Button>
          ) : (
            <Button type="button" variant="fantasma" onClick={() => setConfirmar(true)}>
              <Trash2 aria-hidden />
              Apagar
            </Button>
          ))}
      </form>
    </Folha>
  )
}
