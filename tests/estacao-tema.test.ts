import { describe, expect, it } from 'vitest'
import { estacaoDoApp, parseCoresEstacao } from '../src/lib/estacaoTema'

describe('cores da estação no app', () => {
  it('ligado: segue a estação de hoje; desligado: fica no laranja do verão', () => {
    expect(estacaoDoApp(true, '2027-07-10')).toBe('inverno')
    expect(estacaoDoApp(false, '2027-07-10')).toBe('verao')
  })
  it('padrão é ligado; só "0" desliga', () => {
    expect(parseCoresEstacao(null)).toBe(true)
    expect(parseCoresEstacao('1')).toBe(true)
    expect(parseCoresEstacao('0')).toBe(false)
  })
})
