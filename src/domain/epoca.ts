import { withYearMonth } from './dates'
import { MESES, MESES_CURTOS } from './labels'
import type { Passeio } from './types'

export function mesDoPasseio(p: Pick<Passeio, 'quando' | 'data'>): number | null {
  if (p.quando === 'sem_data' || !p.data) return null
  return Number(p.data.slice(5, 7))
}

export function foraDaEpoca(p: Pick<Passeio, 'quando' | 'data' | 'melhor_meses'>): boolean {
  const mes = mesDoPasseio(p)
  return mes !== null && p.melhor_meses.length > 0 && !p.melhor_meses.includes(mes)
}

function juntar(itens: string[], conector: string): string {
  if (itens.length <= 1) return itens[0] ?? ''
  return itens.slice(0, -1).join(', ') + ` ${conector} ` + itens[itens.length - 1]
}

const ordenados = (meses: number[]) => [...new Set(meses)].filter((m) => m >= 1 && m <= 12).sort((a, b) => a - b)

/** "agosto ou setembro" */
export function mesesPorExtenso(meses: number[]): string {
  return juntar(ordenados(meses).map((m) => MESES[m - 1]), 'ou')
}

/** "ago e set" */
export function mesesCurtos(meses: number[]): string {
  return juntar(ordenados(meses).map((m) => MESES_CURTOS[m - 1]), 'e')
}

/** Próxima vez de um mês da melhor época, a partir de hoje, mantendo o dia (ou o dia 1, se for só o mês). */
export function sugerirData(p: Pick<Passeio, 'quando' | 'data' | 'melhor_meses'>, hoje: string): string | null {
  if (!p.data || p.melhor_meses.length === 0) return null
  const ano = Number(p.data.slice(0, 4))
  for (const y of [ano, ano + 1, ano + 2]) {
    for (const m of ordenados(p.melhor_meses)) {
      const candidato = withYearMonth(p.quando === 'mes' ? p.data.slice(0, 8) + '01' : p.data, y, m)
      if (candidato >= hoje) return candidato
    }
  }
  return null
}
