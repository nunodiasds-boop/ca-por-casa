import { describe, expect, it } from 'vitest'
import { mensagemErro } from './mensagens'

describe('mensagemErro', () => {
  it('traduz os erros mais comuns', () => {
    expect(
      mensagemErro({ code: 'invalid_credentials', message: 'Invalid login credentials' }),
    ).toBe('Email ou palavra-passe errados.')
    expect(
      mensagemErro({ message: 'Esta conta Google não tem acesso ao Cá por Casa.', status: 403 }),
    ).toBe('Este email não tem acesso ao Cá por Casa.')
    expect(mensagemErro({ code: 'email_not_confirmed' })).toContain('confirmar o email')
    expect(mensagemErro({ code: 'weak_password' })).toContain('8 caracteres')
    expect(mensagemErro('qualquer coisa')).toBe(
      'Não foi possível entrar. Tenta outra vez. (qualquer coisa)',
    )
    expect(mensagemErro({ code: 'unexpected_failure', status: 500 })).toBe(
      'Não foi possível entrar. Tenta outra vez. (unexpected_failure)',
    )
  })
})
