/** Quanto tempo depois de um toque na borda a volta ainda conta como o gesto de arrastar. */
const JANELA_MS = 1500

/**
 * A volta veio do gesto de arrastar do navegador, que já anima sozinho?
 * Navegadores novos avisam (hasUAVisualTransition). Nos outros: toque recente na borda
 * da tela e a volta não foi pedida pelo botão do app.
 */
export function veioDoGesto(info: {
  uaAnimou: boolean | undefined
  pedidoPeloApp: boolean
  toqueNaBorda: number | null
  agora: number
}): boolean {
  if (info.uaAnimou !== undefined) return info.uaAnimou
  if (info.pedidoPeloApp || info.toqueNaBorda === null) return false
  return info.agora - info.toqueNaBorda < JANELA_MS
}
