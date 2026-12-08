import { dataLocal, diasEntre, somarDias, somarMeses, type DataLocal } from '@/core/recorrencia'
import type { RegistoCasa, TipoCasa } from '@/core/dados/tipos'

/** Aviso 30 dias antes de a garantia acabar (secção 7.8). */
export const DIAS_AVISO_GARANTIA = 30

export const SECCOES: { tipo: TipoCasa; titulo: string; singular: string }[] = [
  { tipo: 'garantia', titulo: 'Garantias', singular: 'Garantia' },
  { tipo: 'contrato', titulo: 'Contratos', singular: 'Contrato' },
  { tipo: 'manual', titulo: 'Manuais', singular: 'Manual' },
  { tipo: 'contacto', titulo: 'Contactos úteis', singular: 'Contacto' },
  { tipo: 'codigo', titulo: 'Códigos', singular: 'Código' },
]

/** Último dia da garantia: compra + N meses − 1 dia (24 meses a partir de 10/03/2025 → 09/03/2027). */
export const fimDaGarantia = (compra: DataLocal, meses: number): DataLocal =>
  somarDias(somarMeses(compra, meses), -1)

export type EstadoGarantia =
  { estado: 'em_aviso'; dias: number } | { estado: 'valida'; dias: number } | { estado: 'acabou' }

export function estadoGarantia(fim: string, hoje: DataLocal): EstadoGarantia {
  const dias = diasEntre(hoje, dataLocal(fim))
  if (dias < 0) return { estado: 'acabou' }
  if (dias <= DIAS_AVISO_GARANTIA) return { estado: 'em_aviso', dias }
  return { estado: 'valida', dias }
}

/** Garantias que acabam nos próximos 30 dias, a mais próxima primeiro. */
export function garantiasEmAviso(lista: RegistoCasa[], hoje: DataLocal) {
  return lista
    .filter(
      (r) =>
        r.tipo === 'garantia' &&
        r.fim_garantia &&
        estadoGarantia(r.fim_garantia, hoje).estado === 'em_aviso',
    )
    .sort((a, b) => a.fim_garantia!.localeCompare(b.fim_garantia!))
}

/** "acaba hoje", "acaba amanhã", "acaba daqui a 12 dias" */
export function textoFaltam(dias: number) {
  if (dias === 0) return 'acaba hoje'
  if (dias === 1) return 'acaba amanhã'
  return `acaba daqui a ${dias} dias`
}
