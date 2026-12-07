/** Traduz os erros do Supabase Auth para mensagens curtas em português. */
export function mensagemErro(
  erro: { message?: string; code?: string; status?: number } | string,
): string {
  const texto =
    typeof erro === 'string'
      ? erro
      : `${erro.code ?? ''} ${erro.message ?? ''} ${erro.status ?? ''}`
  if (/acesso|403|signup_disabled|not allowed/i.test(texto))
    return 'Este email não tem acesso ao Cá por Casa.'
  if (/invalid_credentials|invalid login/i.test(texto)) return 'Email ou palavra-passe errados.'
  if (/email_not_confirmed|not confirmed/i.test(texto))
    return 'Falta confirmar o email. Abre a mensagem que te enviámos.'
  if (/user_already_exists|already registered/i.test(texto))
    return 'Este email já tem conta. Usa Entrar.'
  if (/weak_password|at least/i.test(texto))
    return 'A palavra-passe tem de ter pelo menos 8 caracteres.'
  if (/rate|too many/i.test(texto))
    return 'Demasiadas tentativas. Espera um minuto e tenta outra vez.'
  const detalhe =
    typeof erro === 'string' ? erro : (erro.code ?? erro.message ?? String(erro.status ?? ''))
  return detalhe
    ? `Não foi possível entrar. Tenta outra vez. (${detalhe})`
    : 'Não foi possível entrar. Tenta outra vez.'
}
