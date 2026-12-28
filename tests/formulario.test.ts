import { describe, expect, it } from 'vitest'
import { anoPadrao, jaPassou, moverPeriodo, precoInvalido } from '../src/domain/formulario'

describe('ano sugerido ao escolher só o mês', () => {
  it('um mês que já passou neste ano vai para o ano que vem', () => {
    expect(anoPadrao(3, '2026-12-28')).toBe(2027)
    expect(anoPadrao(11, '2026-12-28')).toBe(2027)
  })
  it('o mês atual e os que ainda vêm ficam neste ano', () => {
    expect(anoPadrao(12, '2026-12-28')).toBe(2026)
    expect(anoPadrao(6, '2027-03-10')).toBe(2027)
  })
})

describe('data que já passou', () => {
  const hoje = '2026-12-28'
  it('mês inteiro que já acabou passou; o mês atual ainda não', () => {
    expect(jaPassou({ quando: 'mes', data: '2026-03-01', data_fim: null }, hoje)).toBe(true)
    expect(jaPassou({ quando: 'mes', data: '2026-12-01', data_fim: null }, hoje)).toBe(false)
  })
  it('viagem de vários dias só passou depois do último dia', () => {
    expect(jaPassou({ quando: 'dia', data: '2026-12-20', data_fim: '2026-12-30' }, hoje)).toBe(false)
    expect(jaPassou({ quando: 'dia', data: '2026-12-20', data_fim: '2026-12-27' }, hoje)).toBe(true)
  })
  it('sem data nunca passou', () => {
    expect(jaPassou({ quando: 'sem_data', data: null, data_fim: null }, hoje)).toBe(false)
  })
})

describe('mudar o passeio para a melhor época', () => {
  it('uma viagem de vários dias continua com a mesma duração', () => {
    expect(moverPeriodo('2026-12-20', '2026-12-27', '2027-01-20')).toEqual({ dia: '2027-01-20', diaFim: '2027-01-27' })
  })
  it('um passeio de um dia continua de um dia', () => {
    expect(moverPeriodo('2027-03-13', '', '2027-06-13')).toEqual({ dia: '2027-06-13', diaFim: '' })
  })
})

describe('preço que o app não entende', () => {
  it('texto que não é número é avisado em vez de sumir', () => {
    expect(precoInvalido('abc')).toBe(true)
    expect(precoInvalido('199 reais')).toBe(true)
  })
  it('vazio, zero e números válidos passam', () => {
    for (const t of ['', '  ', '0', '0,00', '199', '199,90', '199.90', 'R$ 1.500']) expect(precoInvalido(t)).toBe(false)
  })
})
