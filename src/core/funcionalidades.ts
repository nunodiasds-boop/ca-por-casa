/**
 * Funcionalidades opcionais após rollout: o código fica no repositório, mas não aparece na app.
 * Para ligar uma, muda para true e faz deploy.
 */
export const OPCIONAIS: Readonly<{ nfc: boolean }> = {
  // Autocolantes NFC (Definições, /t/:slug, etiqueta e detalhe da tarefa). Edge Function `nfc` mantém-se.
  nfc: false,
}
