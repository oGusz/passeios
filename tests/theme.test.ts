import { describe, expect, it } from 'vitest'
import { parseThemePref, themeAttribute } from '../src/lib/theme'

describe('tema', () => {
  it('automático não força nada (o CSS segue o celular)', () => {
    expect(themeAttribute('auto')).toBeNull()
  })
  it('claro e escuro viram o atributo do html', () => {
    expect(themeAttribute('light')).toBe('light')
    expect(themeAttribute('dark')).toBe('dark')
  })
  it('valor salvo inválido ou ausente volta para automático', () => {
    expect(parseThemePref(null)).toBe('auto')
    expect(parseThemePref('roxo')).toBe('auto')
    expect(parseThemePref('dark')).toBe('dark')
  })
})
