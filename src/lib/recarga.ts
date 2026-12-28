/**
 * Recarregar em que só vale a carga mais nova, e quem espera por uma carga antiga
 * só continua quando a mais nova já foi aplicada (assim, depois de salvar,
 * o passeio salvo já está na lista).
 */
export function criarRecarga<T>(
  carregar: () => Promise<T>,
  aplicar: (dados: T) => void,
  falhar: (erro: unknown) => void,
): () => Promise<void> {
  let seq = 0
  let ultima: Promise<void> = Promise.resolve()

  return async function recarregar() {
    const minha = ++seq
    const esta = (async () => {
      try {
        const dados = await carregar()
        if (minha === seq) aplicar(dados)
      } catch (erro) {
        if (minha === seq) falhar(erro)
      }
    })()
    ultima = esta
    let atual = esta
    await atual
    while (ultima !== atual) {
      atual = ultima
      await atual
    }
  }
}
