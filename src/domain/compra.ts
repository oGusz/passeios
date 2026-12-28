/**
 * O passeio acabou de ser marcado como comprado enquanto a tela estava aberta.
 * `antes` é undefined na primeira vez que a tela vê o passeio.
 */
export function acabouDeComprar(antes: string | null | undefined, agora: string | null): boolean {
  return antes === null && agora !== null
}
