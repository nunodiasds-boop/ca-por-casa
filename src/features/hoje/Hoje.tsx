import { FiltroPessoas } from '@/components/FiltroPessoas'
import { Cartao, Pagina, Seccao } from '@/components/Pagina'
import { usePessoas } from '@/core/pessoas/pessoas'
import { dataPorExtenso, saudacao } from '@/core/datas'

/** Página Hoje, layout 1 (secção 4). As secções com dados chegam no Dia 3. */
export function Hoje() {
  const { eu } = usePessoas()
  return (
    <Pagina titulo={`${saudacao()}, ${eu?.nome ?? ''}`} subtitulo={dataPorExtenso()}>
      <FiltroPessoas />
      <Seccao titulo="Para hoje">
        <Cartao>
          <p className="text-muted">Nada para hoje.</p>
        </Cartao>
      </Seccao>
    </Pagina>
  )
}
