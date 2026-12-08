/**
 * CSV para o Excel/Numbers em Portugal: separador ";", BOM UTF-8 e fim de linha CRLF.
 * Listas e objetos vão como JSON; null fica vazio.
 */
export const SEPARADOR = ';'

function celula(valor: unknown): string {
  if (valor === null || valor === undefined) return ''
  const texto =
    typeof valor === 'object' ? JSON.stringify(valor) : String(valor as string | number | boolean)
  return /[";\r\n]/.test(texto) || texto !== texto.trim() ? `"${texto.replace(/"/g, '""')}"` : texto
}

export function paraCsv(linhas: Record<string, unknown>[], colunas?: string[]): string {
  const cols = colunas ?? [...new Set(linhas.flatMap((l) => Object.keys(l)))]
  const corpo = [cols.map(celula).join(SEPARADOR)]
  for (const l of linhas) corpo.push(cols.map((c) => celula(l[c])).join(SEPARADOR))
  return '﻿' + corpo.join('\r\n') + '\r\n'
}
