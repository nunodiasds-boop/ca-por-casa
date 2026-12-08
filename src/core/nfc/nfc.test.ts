import { describe, expect, it } from 'vitest'
import { hashToken, leituraRepetida, novoToken, respostaNfc, slugDe, slugValido } from './nfc'

describe('NFC', () => {
  it('token novo: prefixo e 64 hexadecimais, sempre diferente', () => {
    const a = novoToken()
    expect(a).toMatch(/^cpc_[0-9a-f]{64}$/)
    expect(novoToken()).not.toBe(a)
  })

  it('hash SHA-256 em hexadecimal (o mesmo no servidor)', async () => {
    expect(await hashToken('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
    expect(await hashToken(' abc ')).toBe(await hashToken('abc'))
  })

  it('slug a partir do sítio', () => {
    expect(slugDe('Filtro do exaustor')).toBe('filtro-do-exaustor')
    expect(slugDe('  Biberões!  ')).toBe('biberoes')
    expect(slugValido(slugDe('Porta da entrada'))).toBe(true)
    expect(slugValido('Com Espaços')).toBe(false)
  })

  it('segunda leitura nos 10 minutos é ignorada', () => {
    const agora = new Date('2026-12-10T10:00:00Z')
    expect(leituraRepetida(null, agora)).toBe(false)
    expect(leituraRepetida('2026-12-10T09:51:00Z', agora)).toBe(true)
    expect(leituraRepetida('2026-12-10T09:50:00Z', agora)).toBe(false)
  })

  it('resposta do endpoint (secção 11)', () => {
    expect(respostaNfc.tratado('Filtro do exaustor')).toEqual({
      ok: true,
      mensagem: 'Filtro do exaustor: tratado',
    })
  })
})
