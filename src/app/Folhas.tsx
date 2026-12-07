import { useFolhas } from './folhas'
import { EscritaLivre } from '@/features/escrita/EscritaLivre'
import { FormularioTarefa } from '@/features/tarefas/FormularioTarefa'
import { DetalheTarefa } from '@/features/tarefas/DetalheTarefa'
import { Avisos } from '@/components/Avisos'

/** Folhas e avisos comuns, dentro de um fornecedor de dados (app ou demonstração). */
export function Folhas() {
  const { escrita, formulario, detalhe, fechar } = useFolhas()
  return (
    <>
      {escrita && <EscritaLivre aoFechar={fechar} />}
      {formulario && (
        <FormularioTarefa
          key={formulario.id ?? JSON.stringify(formulario.inicial)}
          inicial={formulario.inicial}
          id={formulario.id}
          aoFechar={fechar}
        />
      )}
      {detalhe && <DetalheTarefa id={detalhe} aoFechar={fechar} />}
      <Avisos />
    </>
  )
}
