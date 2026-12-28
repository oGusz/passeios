import { describe, expect, it } from 'vitest'
import { textoCampoData } from '../src/domain/labels'

describe('texto do campo de data', () => {
  it('vazio mostra a dica, para o campo nunca aparecer em branco', () => {
    expect(textoCampoData('', 'Escolher o dia')).toEqual({ texto: 'Escolher o dia', vazio: true })
  })
  it('com data mostra o dia por extenso', () => {
    expect(textoCampoData('2027-03-13', 'Escolher o dia')).toEqual({ texto: 'Sábado, 13 de março de 2027', vazio: false })
  })
  it('algo que não é data também mostra a dica', () => {
    expect(textoCampoData('13/03', 'Escolher o dia').vazio).toBe(true)
  })
})
