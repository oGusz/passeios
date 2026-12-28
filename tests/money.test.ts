import { describe, expect, it } from 'vitest'
import { formatBRL, parseValor, resumoValor } from '../src/domain/money'
import { makePasseio } from './factories'

describe('ler valor digitado', () => {
  it('aceita os jeitos comuns de escrever', () => {
    expect(parseValor('199')).toBe(199)
    expect(parseValor('1.234,50')).toBe(1234.5)
    expect(parseValor('R$ 9.800')).toBe(9800)
    expect(parseValor('60,5')).toBe(60.5)
    expect(parseValor(' 2400 ')).toBe(2400)
  })
  it('aceita centavos com ponto, como o teclado de alguns celulares', () => {
    expect(parseValor('199.90')).toBe(199.9)
    expect(parseValor('12.5')).toBe(12.5)
    expect(parseValor('1234.56')).toBe(1234.56)
    expect(parseValor('1.500')).toBe(1500)
  })
  it('vazio, texto, zero ou negativo viram "sem valor"', () => {
    expect([parseValor(''), parseValor('abc'), parseValor('0'), parseValor('-5')]).toEqual([null, null, null, null])
  })
})

describe('total do passeio', () => {
  const ilhabela = makePasseio({
    custos: [
      { nome: 'Pacote', valor: 199, por: 'pessoa', tipo: 'valor' },
      { nome: 'Almoço', valor: 60, por: 'pessoa', tipo: 'extra' },
      { nome: 'Escuna', valor: 80, por: 'pessoa', tipo: 'extra' },
    ],
  })
  it('soma valor e não inclusos, por pessoa vezes as pessoas', () => {
    expect(resumoValor(ilhabela)).toEqual({ total: 678, porPessoa: 339, pessoas: 2 })
  })
  it('custo do grupo entra uma vez só e some o "por pessoa"', () => {
    const chile = makePasseio({
      custos: [
        { nome: 'Passagem', valor: 2400, por: 'pessoa', tipo: 'valor' },
        { nome: 'Hospedagem', valor: 2600, por: 'grupo', tipo: 'valor' },
        { nome: 'Passeios', valor: 1200, por: 'pessoa', tipo: 'valor' },
      ],
    })
    expect(resumoValor(chile)).toEqual({ total: 9800, porPessoa: null, pessoas: 2 })
  })
  it('item sem preço não conta e nada vira NaN', () => {
    const p = makePasseio({ pessoas: 0, custos: [{ nome: 'Almoço', valor: null, por: 'pessoa', tipo: 'extra' }] })
    expect(resumoValor(p)).toEqual({ total: 0, porPessoa: null, pessoas: 1 })
  })
})

describe('mostrar em reais', () => {
  it('sem centavos quando inteiro, com centavos quando precisa', () => {
    expect(formatBRL(678)).toBe('R$ 678')
    expect(formatBRL(9800)).toBe('R$ 9.800')
    expect(formatBRL(1234.5)).toBe('R$ 1.234,50')
  })
})
