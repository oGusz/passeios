/** Campos enviados ao banco: só um passeio novo leva a lista; editar nunca muda a lista dele. */
export function paraSalvar<T extends { grupo_id: string }>(campos: T, id?: string): T | Omit<T, 'grupo_id'> {
  if (!id) return campos
  const { grupo_id: _lista, ...resto } = campos
  return resto
}
