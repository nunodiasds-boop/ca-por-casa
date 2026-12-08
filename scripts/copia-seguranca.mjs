// Cá por Casa · Cópia de segurança (secção 15), chamada pela GitHub Action.
//   node scripts/copia-seguranca.mjs fotos <pasta>      copia o bucket "fotos" para a pasta
//   node scripts/copia-seguranca.mjs limpar              apaga as fotografias órfãs (> 7 dias)
//   node scripts/copia-seguranca.mjs registar <tipo> [url]  regista a cópia (base | fotos)
// Precisa de SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (secret key) no ambiente.

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const URL_BASE = process.env.SUPABASE_URL?.replace(/\/$/, '')
const CHAVE = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!URL_BASE || !CHAVE) {
  console.error('Faltam SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.')
  process.exit(1)
}
const BUCKET = 'fotos'
const cabecalhos = { apikey: CHAVE, Authorization: `Bearer ${CHAVE}` }

async function pedir(caminho, opcoes = {}) {
  const r = await fetch(`${URL_BASE}${caminho}`, {
    ...opcoes,
    headers: { ...cabecalhos, 'Content-Type': 'application/json', ...opcoes.headers },
  })
  if (!r.ok) throw new Error(`${opcoes.method ?? 'GET'} ${caminho}: ${r.status} ${await r.text()}`)
  return r
}

/** Todos os objetos do bucket (a API lista uma pasta de cada vez). */
async function listar(prefixo = '') {
  const nomes = []
  for (let offset = 0; ; offset += 1000) {
    const r = await pedir(`/storage/v1/object/list/${BUCKET}`, {
      method: 'POST',
      body: JSON.stringify({
        prefix: prefixo,
        limit: 1000,
        offset,
        sortBy: { column: 'name', order: 'asc' },
      }),
    })
    const entradas = await r.json()
    for (const e of entradas) {
      const caminho = prefixo ? `${prefixo}/${e.name}` : e.name
      if (e.id === null) nomes.push(...(await listar(caminho)))
      else nomes.push(caminho)
    }
    if (entradas.length < 1000) return nomes
  }
}

async function copiarFotos(pasta) {
  const nomes = await listar()
  for (const nome of nomes) {
    const r = await pedir(
      `/storage/v1/object/${BUCKET}/${nome.split('/').map(encodeURIComponent).join('/')}`,
    )
    const destino = join(pasta, nome)
    await mkdir(dirname(destino), { recursive: true })
    await writeFile(destino, Buffer.from(await r.arrayBuffer()))
  }
  console.log(`Fotografias copiadas: ${nomes.length}`)
}

async function limparOrfas() {
  const r = await pedir('/rest/v1/rpc/fotos_orfas', { method: 'POST', body: '{}' })
  const orfas = await r.json()
  for (let i = 0; i < orfas.length; i += 100) {
    await pedir(`/storage/v1/object/${BUCKET}`, {
      method: 'DELETE',
      body: JSON.stringify({ prefixes: orfas.slice(i, i + 100) }),
    })
  }
  console.log(`Fotografias órfãs apagadas: ${orfas.length}`)
}

async function registar(tipo, url) {
  await pedir('/rest/v1/rpc/registar_copia_seguranca', {
    method: 'POST',
    body: JSON.stringify({ p_tipo: tipo, p_url: url ?? null }),
  })
  console.log(`Cópia registada: ${tipo}`)
}

const [comando, a, b] = process.argv.slice(2)
if (comando === 'fotos' && a) await copiarFotos(a)
else if (comando === 'limpar') await limparOrfas()
else if (comando === 'registar' && (a === 'base' || a === 'fotos')) await registar(a, b)
else {
  console.error('Uso: copia-seguranca.mjs fotos <pasta> | limpar | registar <base|fotos> [url]')
  process.exit(1)
}
