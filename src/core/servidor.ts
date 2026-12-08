// Tudo o que as Edge Functions partilham com a app: o motor de datas, os textos das notificações
// e as regras do NFC. `pnpm nucleo:deno` gera supabase/functions/_shared/nucleo.gen.js.
export * from './recorrencia'
export * from './notificacoes/resumos'
export * from './nfc/nfc'
export * from './guardados/preview'
