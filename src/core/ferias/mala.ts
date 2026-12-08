import type { ModeloMala } from '../dados/tipos'

/** Listas sugeridas para começar os modelos "Base" e "Bebé" (editáveis em Férias › Modelos). */
export const MALA_SUGERIDA: Record<ModeloMala, string[]> = {
  base: [
    'Cartão de cidadão',
    'Carregadores',
    'Medicamentos',
    'Escova e pasta de dentes',
    'Roupa interior',
    'Pijama',
    'Casaco',
    'Óculos de sol',
    'Protetor solar',
  ],
  bebe: [
    'Fraldas',
    'Toalhitas',
    'Muda de roupa extra',
    'Biberões',
    'Leite',
    'Chupeta',
    'Manta',
    'Termómetro',
    'Boletim de saúde',
    'Muda-fraldas portátil',
    'Porta-bebé',
  ],
}

export const NOMES_MODELO: Record<ModeloMala, string> = { base: 'Base', bebe: 'Bebé' }

const chave = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

/** O que falta copiar do modelo para a mala (sem repetir, ignorando maiúsculas e acentos). */
export function linhasACopiar(modelo: string[], naMala: string[]): string[] {
  const ja = new Set(naMala.map(chave))
  const out: string[] = []
  for (const t of modelo) {
    const k = chave(t)
    if (!k || ja.has(k)) continue
    ja.add(k)
    out.push(t.trim())
  }
  return out
}

/** "1–8 mar" · "28 fev – 3 mar" · "30 dez 2026 – 2 jan 2027" */
export function intervaloDatas(inicio: string, fim: string): string {
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  const [a1, m1, d1] = inicio.split('-').map(Number) as [number, number, number]
  const [a2, m2, d2] = fim.split('-').map(Number) as [number, number, number]
  if (inicio === fim) return `${d1} ${MESES[m1 - 1]}`
  if (a1 !== a2) return `${d1} ${MESES[m1 - 1]} ${a1} – ${d2} ${MESES[m2 - 1]} ${a2}`
  if (m1 !== m2) return `${d1} ${MESES[m1 - 1]} – ${d2} ${MESES[m2 - 1]}`
  return `${d1}–${d2} ${MESES[m1 - 1]}`
}
