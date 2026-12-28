import { describe, expect, it } from 'vitest'
import { acabouDeComprar } from '../src/domain/compra'

describe('quando o carimbo de compra anima', () => {
  it('anima quando o passeio passa de não comprado para comprado', () => {
    expect(acabouDeComprar(null, '2026-12-28T03:00:00Z')).toBe(true)
  })
  it('não anima ao abrir um passeio que já estava comprado', () => {
    expect(acabouDeComprar(undefined, '2026-12-20T03:00:00Z')).toBe(false)
    expect(acabouDeComprar('2026-12-20T03:00:00Z', '2026-12-20T03:00:00Z')).toBe(false)
  })
  it('não anima ao desfazer', () => {
    expect(acabouDeComprar('2026-12-20T03:00:00Z', null)).toBe(false)
  })
})
