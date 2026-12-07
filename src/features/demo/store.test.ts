import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('demonstração', () => {
  beforeEach(() => {
    vi.resetModules()
    localStorage.clear()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-07T10:00:00Z'))
  })

  const carregar = async () => (await import('./store')).useDemo

  it('a água (débito direto a 7 dez) já está tratada às 10h', async () => {
    const s = (await carregar()).getState()
    expect(s.itens.find((i) => i.id === 'agua')?.proxima_data).toBe('2027-01-07')
    const c = s.conclusoes.find(
      (x) => x.item_id === 'agua' && x.origem === 'debito_direto' && !x.desfeita,
    )
    expect(c?.feita_em).toBe('2026-12-07T06:00:00.000Z')
  })

  it('avançar até 10 dez trata a eletricidade sozinha', async () => {
    const useDemo = await carregar()
    expect(useDemo.getState().itens.find((i) => i.id === 'luz')?.proxima_data).toBe('2026-12-10')
    useDemo.getState().definirAgora('2026-12-10', '05:59')
    expect(useDemo.getState().itens.find((i) => i.id === 'luz')?.proxima_data).toBe('2026-12-10')
    useDemo.getState().definirAgora('2026-12-10', '06:00')
    expect(useDemo.getState().itens.find((i) => i.id === 'luz')?.proxima_data).toBe('2027-01-10')
  })

  it('tratar e desfazer repõe a reciclagem (alternar)', async () => {
    const useDemo = await carregar()
    const antes = useDemo.getState().itens.find((i) => i.id === 'reciclagem')!
    useDemo.getState().tratar('reciclagem', 'rita')
    const depois = useDemo.getState().itens.find((i) => i.id === 'reciclagem')!
    expect(depois).toMatchObject({ proxima_data: '2026-12-10', proximo_quem: 'nuno' })
    useDemo.getState().desfazer(useDemo.getState().ultima!)
    expect(useDemo.getState().itens.find((i) => i.id === 'reciclagem')).toEqual(antes)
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
