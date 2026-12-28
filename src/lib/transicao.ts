import { flushSync } from 'react-dom'

/** Para onde a tela se move; o CSS escolhe a animação por este nome (html[data-transicao]). */
export type Direcao = 'frente' | 'volta' | 'troca' | 'aba' | 'proximo' | 'anterior'

export interface DocTransicao {
  documentElement: { dataset: Record<string, string | undefined> }
  startViewTransition?: (atualizar: () => void) => unknown
}

export const movimentoReduzido = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Troca o que está na tela com a animação do navegador (View Transitions).
 * Sem suporte ou com "reduzir movimento", só troca.
 */
export function comTransicao(
  direcao: Direcao,
  atualizar: () => void,
  doc: DocTransicao = document as unknown as DocTransicao,
  reduzido: () => boolean = movimentoReduzido,
): void {
  if (!doc.startViewTransition || reduzido()) {
    atualizar()
    return
  }
  doc.documentElement.dataset.transicao = direcao
  doc.startViewTransition.call(doc, () => flushSync(atualizar))
}
