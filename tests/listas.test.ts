import { describe, expect, it } from 'vitest'
import { destinoNovo, escolherLista, passeioParaEditar } from '../src/domain/listas'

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

describe('para qual lista vai um passeio novo', () => {
  const listas = [{ id: 'casal', nome: 'Nós dois' }, { id: 'amigos', nome: 'Chile com a galera' }]
  it('com várias listas, mostra o nome da lista aberta', () => {
    expect(destinoNovo(listas, 'amigos')).toBe('Chile com a galera')
  })
  it('com uma lista só, não precisa dizer', () => {
    expect(destinoNovo([listas[0]], 'casal')).toBeNull()
  })
})

describe('abrir o formulário de edição', () => {
  const todos = [{ id: 'p1', grupo_id: 'amigos' }, { id: 'p2', grupo_id: 'casal' }]
  it('sem id é um passeio novo', () => {
    expect(passeioParaEditar(undefined, todos)).toEqual({ estado: 'novo' })
  })
  it('acha o passeio em qualquer lista, mesmo que a aberta tenha mudado', () => {
    expect(passeioParaEditar('p1', todos)).toEqual({ estado: 'editar', passeio: todos[0] })
  })
  it('se o passeio sumiu, não vira um passeio novo', () => {
    expect(passeioParaEditar('apagado', todos)).toEqual({ estado: 'sumiu' })
  })
})
