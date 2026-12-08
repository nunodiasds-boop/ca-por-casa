import { expect, test, type Page } from '@playwright/test'
import { admin, hojeLisboa, limpar, nuno, unico } from './apoio'

test.afterAll(limpar)

/** O cartão de "Para hoje" com este título. */
const cartao = (page: Page, titulo: string) =>
  page
    .locator('div')
    .filter({ has: page.getByText(titulo, { exact: true }) })
    .filter({ has: page.getByRole('button', { name: 'Tratado' }) })
    .last()

test('tratar uma tarefa em Hoje: some nos dois telemóveis e fica registado quem tratou', async ({
  page,
  browser,
}) => {
  const eu = await nuno()
  const titulo = unico('Regar o limoeiro')
  const { data: item, error } = await admin()
    .from('item')
    .insert({
      agregado_id: eu.agregado_id,
      criado_por: eu.id,
      tipo: 'tarefa',
      titulo,
      periodicidade: 'semanal',
      rrule: 'FREQ=WEEKLY',
      modo: 'depois_feita',
      janela_dias: 1,
      quem: 'nuno',
      proxima_data: hojeLisboa(),
    })
    .select('id')
    .single()
  if (error) throw error

  // O outro telemóvel (mesma sessão, outro contexto) com Hoje aberto.
  const outro = await browser.newContext({ storageState: 'e2e/.sessao/nuno.json' })
  const pagina2 = await outro.newPage()
  await pagina2.goto('/')
  await expect(cartao(pagina2, titulo)).toBeVisible()

  await page.goto('/')
  const c = cartao(page, titulo)
  await expect(c).toBeVisible()
  await c.getByRole('button', { name: 'Tratado' }).click()

  await expect(page.getByText(`${titulo}: tratado`)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Desfazer' })).toBeVisible()
  await expect(cartao(page, titulo)).toBeHidden()
  // Secção 17, Dia 3: aparece tratado no telemóvel do outro em menos de 2 s.
  await expect(cartao(pagina2, titulo)).toBeHidden({ timeout: 2_000 })
  await outro.close()

  const { data: conclusoes } = await admin()
    .from('conclusao')
    .select('feita_por, desfeita')
    .eq('item_id', item.id)
  expect(conclusoes).toEqual([{ feita_por: eu.id, desfeita: false }])
  const { data: depois } = await admin()
    .from('item')
    .select('proxima_data')
    .eq('id', item.id)
    .single()
  expect(depois?.proxima_data).toBe(hojeLisboa(7))
})

test('criar com a escrita livre: "… amanhã, eu" fica em Tarefas, para amanhã e para quem escreveu', async ({
  page,
}) => {
  const titulo = unico('Ligar ao canalizador')
  await page.goto('/')
  await page.getByRole('button', { name: 'Adicionar' }).click()
  await page.getByPlaceholder('Escreve como dirias').fill(`${titulo} amanhã, eu`)
  await expect(page.getByText('Quando')).toBeVisible()
  await page.getByRole('button', { name: 'Criar', exact: true }).click()

  await expect
    .poll(async () => {
      const { data } = await admin()
        .from('item')
        .select('titulo, proxima_data, quem')
        .ilike('titulo', `${titulo}%`)
      return data
    })
    .toEqual([{ titulo, proxima_data: hojeLisboa(1), quem: 'nuno' }])

  await page.goto('/tarefas')
  await expect(page.getByText(titulo, { exact: true })).toBeVisible()
})

test('compras sem rede: acrescenta, mostra o aviso e envia quando a rede volta', async ({
  page,
  context,
}) => {
  const nome = unico('Pilhas AA')
  await page.goto('/compras')
  await expect(page.getByRole('heading', { name: 'Compras' })).toBeVisible()
  await expect(page.getByText('Leite')).toBeVisible()

  await context.setOffline(true)
  await expect(page.getByRole('status').filter({ hasText: 'Sem rede' })).toBeVisible()
  await page.getByPlaceholder('Acrescentar…').fill(nome)
  await page.getByRole('button', { name: 'Acrescentar', exact: true }).click()
  await expect(page.getByText(nome)).toBeVisible()
  await expect(page.getByText(/as alterações seguem quando a ligação voltar/)).toBeVisible()

  const naBase = async () => {
    const { data } = await admin().from('compra_item').select('nome').eq('nome', nome)
    return data?.length ?? 0
  }
  expect(await naBase()).toBe(0)

  await context.setOffline(false)
  await expect.poll(naBase, { timeout: 10_000 }).toBe(1)
  await expect(page.getByRole('status').filter({ hasText: 'Sem rede' })).toBeHidden()
})
