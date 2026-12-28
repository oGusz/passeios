import { describe, expect, it } from 'vitest'
import { criarNavegacao } from '../src/lib/navegacao'

type Tela = { tipo: 'detalhe' | 'form'; id?: string }

/** Imita o histórico do navegador: o "voltar" avisa a navegação, como o popstate. */
function montar() {
  const entradas: unknown[] = [null]
  let i = 0
  let topo: Tela | null = null
  const historico = {
    pushState(estado: unknown) { entradas.splice(i + 1); entradas.push(estado); i++ },
    go(n: number) { i = Math.max(0, Math.min(entradas.length - 1, i + n)); nav.aoVoltar(entradas[i]) },
  }
  const nav = criarNavegacao<Tela>(historico, (t) => { topo = t })
  return { nav, voltarDoCelular: () => historico.go(-1), topo: () => topo }
}

describe('direção de cada troca', () => {
  it('abrir vai para a frente, salvar um novo troca, voltar do celular volta', () => {
    const entradas: unknown[] = [null]
    let i = 0
    const direcoes: string[] = []
    const historico = {
      pushState(e: unknown) { entradas.splice(i + 1); entradas.push(e); i++ },
      go(n: number) { i += n; nav.aoVoltar(entradas[i]) },
    }
    const nav = criarNavegacao<Tela>(historico, (_t, d) => { direcoes.push(d) })
    nav.abrir({ tipo: 'form' })
    nav.trocar({ tipo: 'detalhe', id: 'b' })
    historico.go(-1)
    expect(direcoes).toEqual(['frente', 'troca', 'volta'])
  })
})

describe('voltar entre as telas', () => {
  it('o voltar do celular na edição volta para o passeio, não para a lista', () => {
    const t = montar()
    t.nav.abrir({ tipo: 'detalhe', id: 'a' })
    t.nav.abrir({ tipo: 'form', id: 'a' })
    t.voltarDoCelular()
    expect(t.topo()).toEqual({ tipo: 'detalhe', id: 'a' })
    t.voltarDoCelular()
    expect(t.topo()).toBeNull()
  })
  it('cancelar ou salvar a edição volta para o passeio', () => {
    const t = montar()
    t.nav.abrir({ tipo: 'detalhe', id: 'a' })
    t.nav.abrir({ tipo: 'form', id: 'a' })
    t.nav.voltar()
    expect(t.topo()).toEqual({ tipo: 'detalhe', id: 'a' })
  })
  it('apagar na edição volta para a lista', () => {
    const t = montar()
    t.nav.abrir({ tipo: 'detalhe', id: 'a' })
    t.nav.abrir({ tipo: 'form', id: 'a' })
    t.nav.voltar(2)
    expect(t.topo()).toBeNull()
  })
  it('salvar um passeio novo mostra o passeio, e voltar leva à lista', () => {
    const t = montar()
    t.nav.abrir({ tipo: 'form' })
    t.nav.trocar({ tipo: 'detalhe', id: 'b' })
    expect(t.topo()).toEqual({ tipo: 'detalhe', id: 'b' })
    t.voltarDoCelular()
    expect(t.topo()).toBeNull()
  })
})

describe('toques rápidos no voltar', () => {
  it('dois "voltar" antes do navegador responder só fecham uma tela', () => {
    const entradas: unknown[] = [null]
    let i = 0
    const pedidos: number[] = []
    const historico = {
      pushState(e: unknown) { entradas.splice(i + 1); entradas.push(e); i++ },
      go(n: number) { pedidos.push(n) },
    }
    const nav = criarNavegacao<Tela>(historico, () => {})
    nav.abrir({ tipo: 'detalhe', id: 'a' })
    nav.voltar()
    nav.voltar()
    expect(pedidos).toEqual([-1])
  })
  it('depois que o navegador voltou, dá para voltar de novo', () => {
    const entradas: unknown[] = [null]
    let i = 0
    const pedidos: number[] = []
    const historico = {
      pushState(e: unknown) { entradas.splice(i + 1); entradas.push(e); i++ },
      go(n: number) { pedidos.push(n); i += n; setTimeout(() => nav.aoVoltar(entradas[i])) },
    }
    const nav = criarNavegacao<Tela>(historico, () => {})
    nav.abrir({ tipo: 'detalhe', id: 'a' })
    nav.abrir({ tipo: 'form', id: 'a' })
    nav.voltar()
    return new Promise<void>((pronto) => setTimeout(() => {
      nav.voltar()
      expect(pedidos).toEqual([-1, -1])
      pronto()
    }, 5))
  })
})

describe('voltar sem animação', () => {
  it('quando o gesto do navegador já animou, a troca vem marcada para não animar', () => {
    const entradas: unknown[] = [null]
    let i = 0
    const direcoes: string[] = []
    const historico = { pushState(e: unknown) { entradas.splice(i + 1); entradas.push(e); i++ }, go() {} }
    const nav = criarNavegacao<Tela>(historico, (_t, d) => { direcoes.push(d) })
    nav.abrir({ tipo: 'detalhe', id: 'a' })
    nav.aoVoltar(entradas[0], false)
    expect(direcoes).toEqual(['frente', 'instantanea'])
  })
  it('sabe se a volta foi pedida pelo botão do app', () => {
    const historico = { pushState() {}, go() {} }
    const nav = criarNavegacao<Tela>(historico, () => {})
    nav.abrir({ tipo: 'detalhe', id: 'a' })
    expect(nav.pediuVoltar()).toBe(false)
    nav.voltar()
    expect(nav.pediuVoltar()).toBe(true)
  })
})
