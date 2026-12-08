import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { paraCsv } from './csv'
import { crc32, criarZip } from './zip'
import { TABELAS_EXPORTAR, ficheiroCsv, ficheiroJson, type Exportacao } from './exportar'

const vazia = () =>
  Object.fromEntries(TABELAS_EXPORTAR.map((t) => [t, []])) as unknown as Exportacao

describe('csv', () => {
  it('usa ";", BOM e CRLF, e escapa aspas, separadores e quebras de linha', () => {
    const csv = paraCsv([
      { titulo: 'Pagar condomínio', valor: 45.5, notas: null },
      { titulo: 'Diz "olá"; adeus', valor: null, notas: 'linha 1\nlinha 2' },
    ])
    expect(csv).toBe(
      '﻿titulo;valor;notas\r\n' +
        'Pagar condomínio;45.5;\r\n' +
        '"Diz ""olá""; adeus";;"linha 1\nlinha 2"\r\n',
    )
  })

  it('listas e objetos vão como JSON', () => {
    expect(paraCsv([{ etiquetas: ['jantar', 'rápido'] }])).toContain('"[""jantar"",""rápido""]"')
  })

  it('tabela vazia fica só com o BOM', () => {
    expect(paraCsv([])).toBe('﻿\r\n')
  })
})

describe('zip', () => {
  it('crc32 de referência', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })

  it('o unzip abre o ficheiro e confirma o conteúdo', () => {
    const zip = criarZip([
      { nome: 'item.csv', conteudo: 'a;b\r\n1;2\r\n' },
      { nome: 'compra_item.csv', conteudo: 'nome\r\nPão\r\n' },
    ])
    const pasta = mkdtempSync(join(tmpdir(), 'zip-'))
    const f = join(pasta, 'teste.zip')
    writeFileSync(f, zip)
    let saida: string
    try {
      saida = execFileSync('unzip', ['-t', f], { encoding: 'utf8' })
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return // sem unzip no sistema
      throw e
    }
    expect(saida).toContain('No errors detected')
    expect(execFileSync('unzip', ['-p', f, 'compra_item.csv'], { encoding: 'utf8' })).toBe(
      'nome\r\nPão\r\n',
    )
  })
})

describe('exportação', () => {
  const quando = new Date('2026-12-07T23:30:00Z') // 23:30 em Lisboa (inverno)

  it('JSON com todas as tabelas e nome com o dia de Lisboa', async () => {
    const dados = vazia()
    dados.compra_item = [{ id: '1', nome: 'Leite' }]
    const f = ficheiroJson(dados, quando)
    expect(f.name).toBe('ca-por-casa-2026-12-07.json')
    const corpo = JSON.parse(await f.text()) as { tabelas: Record<string, unknown[]> }
    expect(Object.keys(corpo.tabelas)).toEqual([...TABELAS_EXPORTAR])
    expect(corpo.tabelas.compra_item).toEqual([{ id: '1', nome: 'Leite' }])
  })

  it('CSV num zip com um ficheiro por tabela', async () => {
    const f = ficheiroCsv(vazia(), quando)
    expect(f.name).toBe('ca-por-casa-2026-12-07-csv.zip')
    const bytes = new Uint8Array(await f.arrayBuffer())
    const texto = new TextDecoder().decode(bytes)
    for (const t of TABELAS_EXPORTAR) expect(texto).toContain(`${t}.csv`)
  })

  it('não exporta segredos', () => {
    for (const t of ['google_conta', 'nfc_token', 'push_subscricao'])
      expect(TABELAS_EXPORTAR as readonly string[]).not.toContain(t)
  })
})
