import { describe, expect, it } from 'vitest'
import { escolherLista } from '../src/domain/listas'

const minhas = [
  { grupo_id: 'amigos', entrou_em: '2027-01-10T00:00:00Z' },
  { grupo_id: 'casal', entrou_em: '2026-12-01T00:00:00Z' },
]

describe('qual lista abrir', () => {
  it('abre a lista escolhida da última vez', () => {
    expect(escolherLista(minhas, 'amigos')).toBe('amigos')
  })
  it('se a lista salva não é mais sua, abre a mais antiga', () => {
    expect(escolherLista(minhas, 'saiu-dela')).toBe('casal')
    expect(escolherLista(minhas, null)).toBe('casal')
  })
  it('sem nenhuma lista, nenhuma', () => {
    expect(escolherLista([], 'casal')).toBeNull()
  })
})
