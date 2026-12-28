import { describe, expect, it } from 'vitest'
import { criarRecarga } from '../src/lib/recarga'

function montar() {
  const pendentes: Array<{ ok: (v: number) => void; erro: (e: unknown) => void }> = []
  const aplicados: number[] = []
  const falhas: unknown[] = []
  const recarregar = criarRecarga(
    () => new Promise<number>((ok, erro) => pendentes.push({ ok, erro })),
    (v) => aplicados.push(v),
    (e) => falhas.push(e),
  )
  return { recarregar, pendentes, aplicados, falhas }
}

const respirar = () => new Promise((r) => setTimeout(r, 0))

describe('recarregar a lista', () => {
  it('quem pediu antes só termina quando a carga mais nova já chegou', async () => {
    const t = montar()
    let primeiraTerminou = false
    const primeira = t.recarregar().then(() => { primeiraTerminou = true })
    const segunda = t.recarregar()
    t.pendentes[0].ok(1)
    await respirar()
    expect(primeiraTerminou).toBe(false)
    t.pendentes[1].ok(2)
    await Promise.all([primeira, segunda])
    expect(primeiraTerminou).toBe(true)
    expect(t.aplicados).toEqual([2])
  })
  it('uma carga antiga que chega depois não apaga a mais nova', async () => {
    const t = montar()
    const a = t.recarregar()
    const b = t.recarregar()
    t.pendentes[1].ok(2)
    t.pendentes[0].ok(1)
    await Promise.all([a, b])
    expect(t.aplicados).toEqual([2])
  })
  it('só o erro da carga mais nova aparece', async () => {
    const t = montar()
    const a = t.recarregar()
    const b = t.recarregar()
    t.pendentes[0].erro(new Error('velho'))
    t.pendentes[1].erro(new Error('novo'))
    await Promise.all([a, b])
    expect(t.falhas.map((e) => (e as Error).message)).toEqual(['novo'])
  })
})
