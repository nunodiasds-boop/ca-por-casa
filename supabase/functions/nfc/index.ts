// NFC pelos Atalhos do iPhone (secção 11, forma A).
//   POST /functions/v1/nfc   { "tag": "<slug>" }   Authorization: Bearer <token pessoal>
//   → { "ok": true, "mensagem": "Filtro do exaustor: tratado" }
// O token é gerado em Definições › Autocolantes NFC; aqui só se compara o hash (SHA-256).
// Uma segunda leitura do mesmo autocolante pela mesma pessoa nos 10 minutos seguintes é ignorada.
// verify_jwt = false: o token pessoal não é um JWT do Supabase.

import { hashToken, leituraRepetida, respostaNfc, tratar } from '../_shared/nucleo.gen.js'
import { CORS, admin, json } from '../_shared/supabase.ts'

const CAMPOS_ITEM =
  'id, agregado_id, tipo, titulo, quem, proximo_quem, essencial, periodicidade, rrule, modo, janela_dias, data_inicio, proxima_data, adiado_para, debito_direto'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ ok: false, mensagem: 'Usa POST' }, 405)

  const token =
    req.headers
      .get('Authorization')
      ?.replace(/^Bearer\s+/i, '')
      .trim() ?? ''
  const { tag } = (await req.json().catch(() => ({}))) as { tag?: unknown }
  const slug = typeof tag === 'string' ? tag.trim().toLowerCase() : ''
  if (!token || !slug) return json(respostaNfc.semTag(), 400)

  const sb = admin()
  try {
    const { data: t } = await sb
      .from('nfc_token')
      .select('pessoa_id, agregado_id')
      .eq('hash', await hashToken(token))
      .eq('revogado', false)
      .maybeSingle()
    if (!t) return json(respostaNfc.semToken(), 401)

    const { data: autocolante } = await sb
      .from('nfc_tag')
      .select('id, item_id')
      .eq('agregado_id', t.agregado_id)
      .eq('slug', slug)
      .maybeSingle()
    if (!autocolante) return json(respostaNfc.semTag(), 404)

    const { data: item } = await sb
      .from('item')
      .select(CAMPOS_ITEM)
      .eq('id', autocolante.item_id)
      .maybeSingle()
    if (!item) return json(respostaNfc.semTag(), 404)

    const agora = new Date()
    const { data: ultima } = await sb
      .from('nfc_leitura')
      .select('lido_em')
      .eq('pessoa_id', t.pessoa_id)
      .eq('tag_id', autocolante.id)
      .order('lido_em', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (leituraRepetida(ultima?.lido_em ?? null, agora)) {
      return json(respostaNfc.repetida(item.titulo))
    }
    await sb.from('nfc_leitura').insert({
      agregado_id: t.agregado_id,
      pessoa_id: t.pessoa_id,
      tag_id: autocolante.id,
      lido_em: agora.toISOString(),
    })

    // Quem leu o autocolante é quem tratou (conta para o "Alternar").
    const { data: pessoa } = await sb.from('pessoa').select('chave').eq('id', t.pessoa_id).single()
    const r = tratar(item, { quem: pessoa!.chave, agora, origem: 'nfc' })
    const { error } = await sb.rpc('tratar_item_servidor', {
      p_item_id: item.id,
      p_esperado_proxima_data: item.proxima_data,
      p_esperado_adiado_para: item.adiado_para,
      p_nova_proxima_data: r.item.proxima_data,
      p_novo_proximo_quem: r.item.proximo_quem,
      p_origem: 'nfc',
      p_pessoa_id: t.pessoa_id,
    })
    if (error) {
      if (/item_ja_concluido/.test(error.message)) return json(respostaNfc.repetida(item.titulo))
      if (/item_alterado/.test(error.message)) return json(respostaNfc.alterado(item.titulo), 409)
      throw error
    }
    return json(respostaNfc.tratado(item.titulo))
  } catch (e) {
    console.error('nfc', e)
    return json({ ok: false, mensagem: 'Não foi possível tratar agora' }, 500)
  }
})
