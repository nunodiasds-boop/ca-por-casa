import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { DatabaseBackup, FileBraces, FileSpreadsheet } from 'lucide-react'
import { Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { agoraLisboa, ddmm } from '@/core/datas'
import { ficheiroCsv, ficheiroJson, lerTudo } from '@/core/exportar/exportar'
import { supabase } from '@/core/supabase/cliente'

/** "08/12 às 03:04" (Lisboa). */
const quando = (iso: string) =>
  `${ddmm(new Date(iso))} às ${format(agoraLisboa(new Date(iso)), 'HH:mm')}`

/** Partilha pelo menu do iPhone (Guardar em Ficheiros, AirDrop…) ou descarrega no computador. */
async function entregar(ficheiro: File) {
  if (navigator.canShare?.({ files: [ficheiro] })) {
    try {
      await navigator.share({ files: [ficheiro] })
      return
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return
      // NotAllowedError (o toque já "expirou"): segue para o descarregamento.
    }
  }
  const url = URL.createObjectURL(ficheiro)
  const a = document.createElement('a')
  a.href = url
  a.download = ficheiro.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

async function backup(acao: 'estado' | 'fazer') {
  const { data, error } = await supabase.functions.invoke<{ aDecorrer: boolean }>('backup-export', {
    body: { acao },
  })
  if (error || !data) throw new Error('Não foi possível falar com o serviço de cópias.')
  return data.aDecorrer
}

/** Definições › Cópia de segurança (secções 7.10 e 15). */
export function CopiaSeguranca() {
  const qc = useQueryClient()
  const [pedida, setPedida] = useState(false)

  const ultimas = useQuery({
    queryKey: ['copia-seguranca'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('copia_seguranca')
        .select('tipo, feita_em')
        .order('feita_em', { ascending: false })
        .limit(20)
      if (error) throw error
      return {
        base: data.find((c) => c.tipo === 'base')?.feita_em ?? null,
        fotos: data.find((c) => c.tipo === 'fotos')?.feita_em ?? null,
      }
    },
  })

  // Depois de "Fazer agora", pergunta de 20 em 20 s até a cópia acabar.
  const estado = useQuery({
    queryKey: ['copia-seguranca', 'estado'],
    queryFn: async () => {
      const aDecorrer = await backup('estado')
      if (!aDecorrer) {
        setPedida(false)
        void qc.invalidateQueries({ queryKey: ['copia-seguranca'], exact: true })
      }
      return aDecorrer
    },
    enabled: pedida,
    refetchInterval: 20_000,
  })

  const fazer = useMutation({
    mutationFn: () => backup('fazer'),
    onSuccess: () => setPedida(true),
  })

  const exportar = useMutation({
    mutationFn: async (formato: 'json' | 'csv') => {
      const dados = await lerTudo(supabase)
      await entregar(formato === 'json' ? ficheiroJson(dados) : ficheiroCsv(dados))
    },
  })

  const aDecorrer = pedida && estado.data !== false

  return (
    <Seccao titulo="Cópia de segurança">
      <div className="rounded-cartao border-line bg-surf flex flex-col gap-3 border p-4">
        <div>
          <p className="font-semibold" role="status">
            {ultimas.isPending
              ? 'A ler…'
              : ultimas.isError
                ? 'Não foi possível ler a data da última cópia.'
                : ultimas.data.base
                  ? `Última cópia: ${quando(ultimas.data.base)}`
                  : 'Ainda não há cópias.'}
          </p>
          <p className="text-muted text-sm">
            Todos os dias às 03:00, guardada 30 dias.
            {ultimas.data?.fotos && ` Fotografias: ${quando(ultimas.data.fotos)}.`}
          </p>
        </div>
        <Button
          variant="contorno"
          disabled={aDecorrer || fazer.isPending}
          onClick={() => fazer.mutate()}
        >
          <DatabaseBackup aria-hidden />
          {aDecorrer ? 'A fazer a cópia…' : 'Fazer agora'}
        </Button>
        {fazer.isError && (
          <p role="alert" className="text-warn text-sm font-medium">
            {fazer.error.message}
          </p>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Button
          variant="contorno"
          disabled={exportar.isPending}
          onClick={() => exportar.mutate('json')}
        >
          <FileBraces aria-hidden />
          Exportar JSON
        </Button>
        <Button
          variant="contorno"
          disabled={exportar.isPending}
          onClick={() => exportar.mutate('csv')}
        >
          <FileSpreadsheet aria-hidden />
          Exportar CSV
        </Button>
      </div>
      {exportar.isPending && (
        <p role="status" className="text-muted mt-2 text-sm">
          A preparar o ficheiro…
        </p>
      )}
      {exportar.isError && (
        <p role="alert" className="text-warn mt-2 text-sm font-medium">
          Não foi possível exportar: {exportar.error.message}
        </p>
      )}
    </Seccao>
  )
}
