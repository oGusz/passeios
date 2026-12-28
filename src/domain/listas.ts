/** Lista que abre: a escolhida da última vez, se ainda for da pessoa; senão a mais antiga. */
export function escolherLista(minhas: { grupo_id: string; entrou_em: string }[], salva: string | null): string | null {
  if (salva && minhas.some((m) => m.grupo_id === salva)) return salva
  const ordem = [...minhas].sort((a, b) => a.entrou_em.localeCompare(b.entrou_em))
  return ordem[0]?.grupo_id ?? null
}

/** Nome da lista que vai receber um passeio novo; só quando a pessoa tem mais de uma. */
export function destinoNovo(listas: { id: string; nome: string }[], aberta: string): string | null {
  if (listas.length < 2) return null
  return listas.find((l) => l.id === aberta)?.nome ?? null
}

/** O formulário procura o passeio em todas as listas; se ele sumiu, nunca vira um passeio novo. */
export function passeioParaEditar<P extends { id: string }>(id: string | undefined, todos: P[]):
  { estado: 'novo' } | { estado: 'editar'; passeio: P } | { estado: 'sumiu' } {
  if (!id) return { estado: 'novo' }
  const passeio = todos.find((p) => p.id === id)
  return passeio ? { estado: 'editar', passeio } : { estado: 'sumiu' }
}
