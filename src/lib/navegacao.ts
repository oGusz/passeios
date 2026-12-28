export interface Historico {
  pushState(estado: unknown, titulo: string): void
  go(n: number): void
}

/**
 * Telas abertas por cima das abas, uma entrada no histórico por tela,
 * para o "voltar" do celular fechar só a de cima.
 */
export type DirecaoNav = 'frente' | 'volta' | 'troca' | 'instantanea'

export function criarNavegacao<T>(historico: Historico, aoMudar: (topo: T | null, direcao: DirecaoNav) => void) {
  const pilha: T[] = []
  // Telas que já pedimos para fechar e o navegador ainda não confirmou (popstate).
  let pendentes = 0
  const avisar = (direcao: DirecaoNav) => aoMudar(pilha.length ? pilha[pilha.length - 1] : null, direcao)

  function abrir(tela: T) {
    pilha.push(tela)
    historico.pushState({ passeios: pilha.length }, '')
    avisar('frente')
  }

  return {
    abrir,
    /** Troca a tela de cima sem criar outra entrada (ex.: salvar um passeio novo mostra o passeio). */
    trocar(tela: T) {
      if (!pilha.length) return abrir(tela)
      pilha[pilha.length - 1] = tela
      avisar('troca')
    },
    voltar(n = 1) {
      const k = Math.min(n, pilha.length - pendentes)
      if (k <= 0) return
      pendentes += k
      historico.go(-k)
    },
    /** A volta em andamento foi pedida pelo app (botão Voltar, Cancelar, salvar). */
    pediuVoltar: () => pendentes > 0,
    /** Chamado no popstate com o estado da entrada em que o navegador parou. Sem animação quando o navegador já animou. */
    aoVoltar(estado: unknown, animar = true) {
      const nivel = typeof estado === 'object' && estado && 'passeios' in estado ? Number((estado as { passeios: unknown }).passeios) || 0 : 0
      pendentes = 0
      pilha.length = Math.min(nivel, pilha.length)
      avisar(animar ? 'volta' : 'instantanea')
    },
  }
}
