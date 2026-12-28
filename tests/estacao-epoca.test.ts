import { describe, expect, it } from 'vitest'
import { estacaoDe } from '../src/domain/estacao'
import { foraDaEpoca, mesesCurtos, mesesPorExtenso, sugerirData } from '../src/domain/epoca'
import { makePasseio } from './factories'

describe('estação do ano (hemisfério sul)', () => {
  it('nas viradas', () => {
    expect(['2026-12-20', '2026-12-21', '2027-03-19', '2027-03-20'].map(estacaoDe)).toEqual(['primavera', 'verao', 'verao', 'outono'])
    expect(['2027-06-20', '2027-06-21', '2027-09-21', '2027-09-22'].map(estacaoDe)).toEqual(['outono', 'inverno', 'inverno', 'primavera'])
    expect(estacaoDe('2027-01-15')).toBe('verao')
  })
})

describe('melhor época', () => {
  const holambra = makePasseio({ quando: 'mes', data: '2027-03-01', melhor_meses: [8, 9] })
  it('março fora de agosto e setembro', () => {
    expect(foraDaEpoca(holambra)).toBe(true)
    expect(foraDaEpoca({ ...holambra, data: '2027-08-01' })).toBe(false)
  })
  it('sem melhor época ou sem data, não avisa', () => {
    expect(foraDaEpoca({ ...holambra, melhor_meses: [] })).toBe(false)
    expect(foraDaEpoca({ ...holambra, quando: 'sem_data', data: null })).toBe(false)
  })
  it('textos dos meses', () => {
    expect(mesesPorExtenso([8, 9])).toBe('agosto ou setembro')
    expect(mesesPorExtenso([6, 7, 8])).toBe('junho, julho ou agosto')
    expect(mesesCurtos([8, 9])).toBe('ago e set')
    expect(mesesCurtos([6, 7, 8])).toBe('jun, jul e ago')
  })
  it('sugere a próxima vez do melhor mês, mantendo dia ou só mês', () => {
    expect(sugerirData(holambra, '2027-01-10')).toBe('2027-08-01')
    expect(sugerirData({ ...holambra, quando: 'dia', data: '2027-11-14' }, '2027-10-01')).toBe('2028-08-14')
    expect(sugerirData({ ...holambra, quando: 'dia', data: '2027-03-31', melhor_meses: [9] }, '2027-01-10')).toBe('2027-09-30')
  })
})
