/** Lista que abre: a escolhida da última vez, se ainda for da pessoa; senão a mais antiga. */
export function escolherLista(minhas: { grupo_id: string; entrou_em: string }[], salva: string | null): string | null {
  if (salva && minhas.some((m) => m.grupo_id === salva)) return salva
  const ordem = [...minhas].sort((a, b) => a.entrou_em.localeCompare(b.entrou_em))
  return ordem[0]?.grupo_id ?? null
}
