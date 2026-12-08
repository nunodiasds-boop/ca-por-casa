import { expect, test as setup } from '@playwright/test'
import { PALAVRA_PASSE, admin, limpar, nuno } from './apoio'

/** Garante a conta do Nuno (email da tabela pessoa) e guarda a sessão para os testes. */
setup('entrar como Nuno', async ({ page }) => {
  await limpar()
  const { email } = await nuno()
  const sb = admin()
  const { data } = await sb.auth.admin.listUsers()
  const existente = data.users.find((u) => u.email === email)
  if (existente) await sb.auth.admin.updateUserById(existente.id, { password: PALAVRA_PASSE })
  else {
    const { error } = await sb.auth.admin.createUser({
      email,
      password: PALAVRA_PASSE,
      email_confirm: true,
    })
    if (error) throw error
  }

  await page.goto('/entrar')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Palavra-passe').fill(PALAVRA_PASSE)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page.getByRole('heading', { name: /Bom dia|Boa tarde|Boa noite/ })).toBeVisible()
  await page.context().storageState({ path: 'e2e/.sessao/nuno.json' })
})
