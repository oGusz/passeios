import type { Passeio } from './types'

/** Lê "199", "1.234,50", "R$ 9.800" e "199.90". Vazio, texto, zero ou negativo: null. */
export function parseValor(text: string): number | null {
  const clean = text.replace(/R\$/i, '').replace(/\s/g, '')
  // Ponto seguido de 1 ou 2 dígitos são centavos ("199.90"); seguido de 3, é milhar ("1.500").
  if (/^\d+\.\d{1,2}$/.test(clean)) {
    const n = Number(clean)
    return Number.isFinite(n) && n > 0 ? n : null
  }
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(clean)) return null
  const n = Number(clean.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : null
}

export interface ResumoValor {
  total: number
  /** só quando todos os custos são por pessoa */
  porPessoa: number | null
  pessoas: number
}

export function resumoValor(p: Pick<Passeio, 'custos' | 'pessoas'>): ResumoValor {
  const pessoas = Math.max(1, Math.floor(p.pessoas || 1))
  const validos = p.custos.filter((c) => typeof c.valor === 'number' && Number.isFinite(c.valor) && c.valor > 0)
  const total = validos.reduce((soma, c) => soma + (c.valor as number) * (c.por === 'pessoa' ? pessoas : 1), 0)
  const todosPorPessoa = validos.length > 0 && validos.every((c) => c.por === 'pessoa')
  const porPessoa = todosPorPessoa ? validos.reduce((s, c) => s + (c.valor as number), 0) : null
  return { total: Math.round(total * 100) / 100, porPessoa, pessoas }
}

export function formatBRL(n: number): string {
  const inteiro = Math.abs(n - Math.round(n)) < 0.005
  return 'R$ ' + n.toLocaleString('pt-BR', inteiro
    ? { maximumFractionDigits: 0 }
    : { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
