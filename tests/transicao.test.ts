import { describe, expect, it } from 'vitest'
import { comTransicao } from '../src/lib/transicao'

function docFalso(comApi = true) {
  const chamadas: string[] = []
  const doc = {
    documentElement: { dataset: {} as Record<string, string | undefined> },
    startViewTransition: comApi ? (cb: () => void) => { chamadas.push('transicao'); cb() } : undefined,
  }
  return { doc, chamadas }
}

describe('animar uma troca de tela', () => {
  it('usa a transição do navegador e marca a direção', () => {
    const { doc, chamadas } = docFalso()
    let mudou = false
    comTransicao('volta', () => { mudou = true }, doc)
    expect(chamadas).toEqual(['transicao'])
    expect(doc.documentElement.dataset.transicao).toBe('volta')
    expect(mudou).toBe(true)
  })
  it('sem a transição do navegador, só muda', () => {
    const { doc } = docFalso(false)
    let mudou = false
    comTransicao('frente', () => { mudou = true }, doc)
    expect(mudou).toBe(true)
  })
  it('com "reduzir movimento", só muda', () => {
    const { doc, chamadas } = docFalso()
    let mudou = false
    comTransicao('frente', () => { mudou = true }, doc, () => true)
    expect(chamadas).toEqual([])
    expect(mudou).toBe(true)
  })
})
