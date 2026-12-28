import { fimDoPasseio } from './aviso'
import { addDays, diffDays } from './dates'
import { parseValor } from './money'
import type { Passeio } from './types'

/** Ano que faz sentido para "só o mês": se o mês já passou neste ano, é o ano que vem. */
export function anoPadrao(mes: number, hoje: string): number {
  const ano = Number(hoje.slice(0, 4))
  return mes < Number(hoje.slice(5, 7)) ? ano + 1 : ano
}

/** O passeio acaba antes de hoje (e por isso sairia das listas). */
export function jaPassou(p: Pick<Passeio, 'quando' | 'data' | 'data_fim'>, hoje: string): boolean {
  const fim = fimDoPasseio(p)
  return fim !== null && fim < hoje
}

/** Leva o passeio para outro primeiro dia mantendo a duração. */
export function moverPeriodo(dia: string, diaFim: string, novoDia: string): { dia: string; diaFim: string } {
  if (!diaFim) return { dia: novoDia, diaFim: '' }
  return { dia: novoDia, diaFim: addDays(novoDia, diffDays(dia, diaFim)) }
}

/** Algo foi escrito no preço, mas não dá para ler como valor. Zero conta como "sem preço". */
export function precoInvalido(texto: string): boolean {
  const t = texto.trim()
  if (!t || parseValor(t) !== null) return false
  return !/^(R\$)?\s*0+([.,]0{1,2})?$/i.test(t)
}
