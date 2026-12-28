/** Para onde o Google devolve a pessoa: o início do app, mantendo só o código de convite. */
export function oauthRedirectUrl(href: string): string {
  const url = new URL(href)
  const convite = url.searchParams.get('convite')
  return `${url.origin}/${convite ? `?convite=${encodeURIComponent(convite)}` : ''}`
}

/** Primeiro nome vindo dos dados da conta (Google preenche full_name/name). */
export function firstName(meta: Record<string, unknown> | undefined): string {
  const full = (meta?.full_name ?? meta?.name ?? '') as string
  return full.trim().split(/\s+/)[0] ?? ''
}
