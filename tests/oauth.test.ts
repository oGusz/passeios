import { describe, expect, it } from 'vitest'
import { firstName, oauthRedirectUrl } from '../src/lib/oauth'

describe('volta do login com Google', () => {
  it('volta para o app mantendo o código de convite', () => {
    expect(oauthRedirectUrl('https://app.exemplo.dev/?convite=K7QM4P&x=1#a')).toBe('https://app.exemplo.dev/?convite=K7QM4P')
  })
  it('sem convite volta para o início do app', () => {
    expect(oauthRedirectUrl('https://app.exemplo.dev/?x=1')).toBe('https://app.exemplo.dev/')
  })
})

describe('primeiro nome da conta Google', () => {
  it('pega o primeiro nome do nome completo', () => {
    expect(firstName({ full_name: 'Gustavo Silva' })).toBe('Gustavo')
  })
  it('usa "name" quando não há "full_name" e devolve vazio sem nada', () => {
    expect(firstName({ name: 'Bia' })).toBe('Bia')
    expect(firstName({})).toBe('')
    expect(firstName(undefined)).toBe('')
  })
})
