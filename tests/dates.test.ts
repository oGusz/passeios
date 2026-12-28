import { describe, expect, it } from 'vitest'
import { addDays, diffDays, todayISO, weekdayOf, weekIndex, weekStart } from '../src/domain/dates'

describe('datas em São Paulo', () => {
  it('às 22h30 em São Paulo (01h30 UTC do dia seguinte) hoje ainda é o dia de São Paulo', () => {
    expect(todayISO(new Date('2026-12-14T01:30:00Z'))).toBe('2026-12-13')
  })
  it('semana começa na segunda', () => {
    expect(weekStart('2026-12-13')).toBe('2026-12-07')
    expect(weekStart('2026-12-14')).toBe('2026-12-14')
  })
  it('soma e diferença de dias atravessando o ano', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(diffDays('2026-12-10', '2026-12-13')).toBe(3)
  })
  it('dia da semana e número da semana', () => {
    expect(weekdayOf('2026-12-13')).toBe(0)
    expect(weekIndex('1970-01-12')).toBe(1)
  })
})
