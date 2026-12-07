import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('demonstração', () => {
  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
    vi.useFakeTimers({ toFake: ['Date'] })
    // Segunda-feira, 7 dez 2026, 10h em Lisboa.
    vi.setSystemTime(new Date('2026-12-07T10:00:00Z'))
  })

  const carregar = async () => (await import('./store')).useDemo
  const item = (s: { itens: { id: string }[] }, id: string) =>
    s.itens.find((i) => i.id === id) as never as {
      proxima_data: string
      proximo_quem: string | null
    }

  it('avançar até ao dia de vencimento às 06:00 trata a eletricidade (débito direto) sozinha', async () => {
    const useDemo = await carregar()
    expect(item(useDemo.getState(), 'eletricidade').proxima_data).toBe('2026-12-10')
    useDemo.getState().definirAgora('2026-12-10', '05:59')
    expect(item(useDemo.getState(), 'eletricidade').proxima_data).toBe('2026-12-10')
    useDemo.getState().definirAgora('2026-12-10', '06:00')
    expect(item(useDemo.getState(), 'eletricidade').proxima_data).toBe('2027-01-10')
  })

  it('tratar e desfazer repõe o frigorífico (alternar)', async () => {
    const useDemo = await carregar()
    const antes = item(useDemo.getState(), 'frigorifico')
    const c = useDemo.getState().tratar('frigorifico', 'rita')
    expect(item(useDemo.getState(), 'frigorifico')).toMatchObject({
      proxima_data: '2027-01-07',
      proximo_quem: 'nuno',
    })
    useDemo.getState().desfazer(c.id)
    expect(item(useDemo.getState(), 'frigorifico')).toEqual(antes)
  })

  it('simular a Rita trata a primeira coisa para hoje', async () => {
    const useDemo = await carregar()
    useDemo.getState().simularRita()
    const s = useDemo.getState()
    expect(s.simulado).toMatch(/^A Rita tratou/)
    expect(s.conclusoes[0]).toMatchObject({ feita_por: 'rita', origem: 'app' })
  })

  it('compras sem rede ficam pendentes até voltar a ligação', async () => {
    const useDemo = await carregar()
    useDemo.getState().definirSemRede(true)
    useDemo
      .getState()
      .operarCompras([{ tipo: 'atualizar', id: 'leite', campos: { riscado: true } }])
    expect(useDemo.getState().pendentes).toBe(1)
    useDemo.getState().definirSemRede(false)
    expect(useDemo.getState().pendentes).toBe(0)
    expect(useDemo.getState().compras.find((c) => c.id === 'leite')?.riscado).toBe(true)
  })

  it('desligar o Modo bebé acaba a pausa ontem', async () => {
    const useDemo = await carregar()
    useDemo.getState().ligarPausa(14)
    expect(useDemo.getState().pausa).toMatchObject({ inicio: '2026-12-07', fim: '2026-12-20' })
    useDemo.getState().definirAgora('2026-12-10', '10:00')
    useDemo.getState().desligarPausa()
    expect(useDemo.getState().pausa?.fim).toBe('2026-12-09')
  })
})
