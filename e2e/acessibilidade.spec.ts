import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { IDS_TEMA } from '../src/core/tema/temas'

/**
 * Revisão de acessibilidade (secções 1 e 12): contraste ≥ 4,5:1 (axe, WCAG AA) e
 * alvos de toque ≥ 44 px, nos 8 temas, nos ecrãs principais.
 */
const ECRAS = [
  '/',
  '/tarefas',
  '/compras',
  '/agenda',
  '/mais',
  '/receitas',
  '/bebe',
  '/ferias',
  '/guardados',
  '/casa',
  '/nos',
  '/definicoes',
]

/** Elementos tocáveis com menos de 44 px de altura ou de largura. */
async function verificar(page: Page) {
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  const problemas = axe.violations.map(
    (v) =>
      `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${(n.failureSummary ?? '').split('\n')[1] ?? ''}`).join(' | ')}`,
  )
  expect(problemas, 'axe').toEqual([])
  expect(await alvosPequenos(page), 'alvos < 44 px').toEqual([])
}

async function alvosPequenos(page: Page) {
  return page.evaluate(() => {
    const sel =
      'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=radio], [role=checkbox], [role=switch], [role=tab], [role=option]'
    const pequenos: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      if (el.closest('[aria-hidden=true], [inert]') || el.classList.contains('sr-only')) continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      const estilo = getComputedStyle(el)
      if (estilo.visibility === 'hidden' || estilo.display === 'none') continue
      // Um campo de texto dentro de um rótulo maior conta com o rótulo.
      const alvo = el.closest('label')?.getBoundingClientRect() ?? r
      const a = Math.max(r.height, alvo.height)
      const l = Math.max(r.width, alvo.width)
      if (a < 43.5 || l < 43.5) {
        const nome = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)
        pequenos.push(`${el.tagName.toLowerCase()} "${nome}" ${Math.round(l)}×${Math.round(a)}`)
      }
    }
    return pequenos
  })
}

for (const tema of IDS_TEMA) {
  test.describe(`tema ${tema}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => {
        localStorage.setItem(
          'cpc-tema',
          JSON.stringify({
            state: { tema: t, modo: t === 'noite' ? 'escuro' : 'claro' },
            version: 0,
          }),
        )
      }, tema)
    })

    for (const ecra of ECRAS) {
      test(`${ecra}: contraste e alvos de toque`, async ({ page }) => {
        await page.goto(ecra)
        await expect(page.locator('h1')).toBeVisible()
        await page.waitForLoadState('networkidle')
        await expect(page.locator('html')).toHaveAttribute('data-tema', tema)

        await verificar(page)
      })
    }

    test('folhas: escrita livre e detalhe de uma conta', async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Adicionar' }).click()
      await page
        .getByPlaceholder('Escreve como dirias')
        .fill('Pagar água dia 3 todos os meses, Rita')
      await expect(page.getByRole('button', { name: 'Criar', exact: true })).toBeEnabled()
      await verificar(page)

      await page.goto('/tarefas')
      await page.getByText('Pagar condomínio', { exact: true }).first().click()
      await page.getByRole('button', { name: 'Apagar', exact: true }).click()
      await expect(page.getByRole('button', { name: 'Apagar de vez' })).toBeVisible()
      await verificar(page)
    })
  })
}
