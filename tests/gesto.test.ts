import { describe, expect, it } from 'vitest'
import { veioDoGesto } from '../src/lib/gesto'

describe('voltar arrastando pela borda', () => {
  it('quando o navegador avisa que já animou, o app não anima de novo', () => {
    expect(veioDoGesto({ uaAnimou: true, pedidoPeloApp: false, toqueNaBorda: null, agora: 1000 })).toBe(true)
  })
  it('quando o navegador avisa que não animou, o app anima', () => {
    expect(veioDoGesto({ uaAnimou: false, pedidoPeloApp: false, toqueNaBorda: 900, agora: 1000 })).toBe(false)
  })
  it('navegador sem o aviso: toque recente na borda sem o botão do app é o gesto', () => {
    expect(veioDoGesto({ uaAnimou: undefined, pedidoPeloApp: false, toqueNaBorda: 600, agora: 1000 })).toBe(true)
  })
  it('o botão "Voltar" do app sempre anima', () => {
    expect(veioDoGesto({ uaAnimou: undefined, pedidoPeloApp: true, toqueNaBorda: 900, agora: 1000 })).toBe(false)
  })
  it('sem toque recente na borda (ex.: botão voltar do Android), o app anima', () => {
    expect(veioDoGesto({ uaAnimou: undefined, pedidoPeloApp: false, toqueNaBorda: null, agora: 1000 })).toBe(false)
    expect(veioDoGesto({ uaAnimou: undefined, pedidoPeloApp: false, toqueNaBorda: 1000 - 5000, agora: 1000 })).toBe(false)
  })
})
