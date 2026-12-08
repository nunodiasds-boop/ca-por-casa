import { useState } from 'react'
import { Seccao } from '@/components/Pagina'
import { Button } from '@/components/ui/button'
import { useAvisos } from '@/components/avisos'
import { useDados } from '@/core/dados/contexto'
import { dataLocal, diaMes, hojeEmLisboa, somarDias } from '@/core/recorrencia'
import { Campo, entrada, Interruptor } from '@/features/tarefas/FormularioTarefa'

/** Definições › Pausas (secções 5.3 e 7.10): Modo bebé com datas e Modo férias automático. */
export function Pausas() {
  const d = useDados()
  const { mostrar } = useAvisos()
  const hoje = hojeEmLisboa(d.agora())
  const bebe = d.pausas.find((p) => p.tipo === 'bebe' && p.ativa && p.fim >= hoje)
  const [inicio, setInicio] = useState<string>(hoje)
  const [fim, setFim] = useState<string>(somarDias(hoje, 41))

  return (
    <Seccao titulo="Pausas">
      <div className="rounded-cartao border-line bg-surf border p-4">
        <p className="text-[15px] font-semibold">Modo bebé</p>
        <p className="text-muted text-sm">
          Entre as datas, as tarefas não essenciais ficam em pausa. No fim, as que venceram aparecem
          em Hoje (sem acumular).
        </p>
        {bebe ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="flex-1 font-semibold">
              Ligado de {diaMes(dataLocal(bebe.inicio))} a {diaMes(dataLocal(bebe.fim))}
            </p>
            <Button
              size="sm"
              variant="contorno"
              onClick={async () => {
                try {
                  await d.desligarPausa(bebe)
                  mostrar('Modo bebé desligado')
                } catch {
                  mostrar('Não foi possível desligar. Verifica a ligação.')
                }
              }}
            >
              Desligar
            </Button>
          </div>
        ) : (
          <form
            className="mt-3 flex flex-col gap-3"
            onSubmit={async (e) => {
              e.preventDefault()
              if (!inicio || !fim || fim < inicio)
                return mostrar('Escolhe as datas (fim depois do início).')
              try {
                await d.ligarModoBebe(inicio, fim)
                mostrar(`Modo bebé ligado até ${diaMes(dataLocal(fim))}`)
              } catch {
                mostrar('Não foi possível ligar. Verifica a ligação.')
              }
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="De" id="pb-inicio">
                <input
                  id="pb-inicio"
                  type="date"
                  value={inicio}
                  onChange={(e) => setInicio(e.target.value)}
                  className={entrada}
                />
              </Campo>
              <Campo rotulo="Até" id="pb-fim">
                <input
                  id="pb-fim"
                  type="date"
                  value={fim}
                  min={inicio}
                  onChange={(e) => setFim(e.target.value)}
                  className={entrada}
                />
              </Campo>
            </div>
            <Button type="submit" variant="suave">
              Ligar Modo bebé
            </Button>
          </form>
        )}
      </div>

      <div className="rounded-cartao border-line bg-surf mt-3 border px-4">
        <Interruptor
          rotulo="Modo férias automático"
          descricao="Cada viagem em Férias pausa as tarefas não essenciais entre as datas da viagem."
          ativo={d.ferias.automatico}
          aoMudar={async (ligado) => {
            try {
              await d.ferias.definirAutomatico(ligado)
            } catch {
              mostrar('Não foi possível mudar. Verifica a ligação.')
            }
          }}
        />
      </div>
    </Seccao>
  )
}
