import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CHAVES_COR, IDS_TEMA, TEMAS, contraste, temaEfetivo, varCss } from './temas'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')

describe('temas', () => {
  it('tem os 8 temas da especificação', () => {
    expect(IDS_TEMA).toEqual([
      'salvia',
      'oceano',
      'terracota',
      'lavanda',
      'sol',
      'grafite',
      'rosa',
      'noite',
    ])
  })

  it.each(IDS_TEMA)('o CSS do tema %s tem as mesmas cores que temas.ts', (id) => {
    const bloco = css.match(new RegExp(`\\[data-tema='${id}'\\][^{]*\\{([^}]*)\\}`))?.[1]
    expect(bloco, `bloco CSS de ${id}`).toBeDefined()
    for (const k of CHAVES_COR) {
      expect(bloco?.toLowerCase()).toContain(`${varCss(k)}: ${TEMAS[id].cores[k].toLowerCase()};`)
    }
  })

  it.each(IDS_TEMA)('o tema %s cumpre contraste ≥ 4,5:1 nos pares de texto', (id) => {
    const c = TEMAS[id].cores
    const pares: [string, string][] = [
      [c.ink, c.bg],
      [c.ink, c.surf],
      [c.ink, c.soft],
      [c.muted, c.bg],
      [c.muted, c.surf],
      [c.onAcc, c.acc],
      [c.acc, c.bg],
      [c.acc, c.surf],
      [c.acc, c.soft],
      [c.warn, c.bg],
      [c.warn, c.surf],
      [c.warn, c.soft],
      [c.muted, c.soft],
      // Botão "aviso" (Apagar): texto surf sobre warn (branco no Noite dava 2,4:1).
      [c.surf, c.warn],
    ]
    for (const [a, b] of pares)
      expect(contraste(a, b), `${a} sobre ${b}`).toBeGreaterThanOrEqual(4.5)
  })

  it('o modo escuro usa sempre Noite', () => {
    expect(temaEfetivo('rosa', 'escuro', false)).toBe('noite')
    expect(temaEfetivo('rosa', 'auto', true)).toBe('noite')
    expect(temaEfetivo('rosa', 'auto', false)).toBe('rosa')
    expect(temaEfetivo('rosa', 'claro', true)).toBe('rosa')
  })
})
