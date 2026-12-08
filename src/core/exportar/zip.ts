/**
 * ZIP mínimo sem compressão ("stored"), para juntar os CSV da exportação num só ficheiro
 * (no iPhone partilha-se melhor um ficheiro do que vários). Nomes em UTF-8.
 */

const TABELA_CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

export function crc32(dados: Uint8Array): number {
  let c = 0xffffffff
  for (const b of dados) c = TABELA_CRC[(c ^ b) & 0xff]! ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/** Data e hora no formato MS-DOS (hora local). */
function dataDos(d: Date): { hora: number; data: number } {
  return {
    hora: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
    data: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  }
}

export interface FicheiroZip {
  nome: string
  conteudo: string | Uint8Array
}

export function criarZip(ficheiros: FicheiroZip[], quando = new Date()): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder()
  const { hora, data } = dataDos(quando)
  const locais: Uint8Array[] = []
  const centrais: Uint8Array[] = []
  let deslocamento = 0

  for (const f of ficheiros) {
    const nome = enc.encode(f.nome)
    const dados = typeof f.conteudo === 'string' ? enc.encode(f.conteudo) : f.conteudo
    const crc = crc32(dados)

    const local = new Uint8Array(30 + nome.length)
    const l = new DataView(local.buffer)
    l.setUint32(0, 0x04034b50, true)
    l.setUint16(4, 20, true) // versão necessária
    l.setUint16(6, 0x0800, true) // nomes em UTF-8
    l.setUint16(8, 0, true) // sem compressão
    l.setUint16(10, hora, true)
    l.setUint16(12, data, true)
    l.setUint32(14, crc, true)
    l.setUint32(18, dados.length, true)
    l.setUint32(22, dados.length, true)
    l.setUint16(26, nome.length, true)
    local.set(nome, 30)

    const central = new Uint8Array(46 + nome.length)
    const c = new DataView(central.buffer)
    c.setUint32(0, 0x02014b50, true)
    c.setUint16(4, 20, true)
    c.setUint16(6, 20, true)
    c.setUint16(8, 0x0800, true)
    c.setUint16(10, 0, true)
    c.setUint16(12, hora, true)
    c.setUint16(14, data, true)
    c.setUint32(16, crc, true)
    c.setUint32(20, dados.length, true)
    c.setUint32(24, dados.length, true)
    c.setUint16(28, nome.length, true)
    c.setUint32(42, deslocamento, true)
    central.set(nome, 46)

    locais.push(local, dados)
    centrais.push(central)
    deslocamento += local.length + dados.length
  }

  const tamanhoCentral = centrais.reduce((s, b) => s + b.length, 0)
  const fim = new Uint8Array(22)
  const e = new DataView(fim.buffer)
  e.setUint32(0, 0x06054b50, true)
  e.setUint16(8, ficheiros.length, true)
  e.setUint16(10, ficheiros.length, true)
  e.setUint32(12, tamanhoCentral, true)
  e.setUint32(16, deslocamento, true)

  const partes = [...locais, ...centrais, fim]
  const total = new Uint8Array(partes.reduce((s, b) => s + b.length, 0))
  let i = 0
  for (const p of partes) {
    total.set(p, i)
    i += p.length
  }
  return total
}
