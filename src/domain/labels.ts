import { weekdayOf } from './dates'
import type { Tipo } from './types'

export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']
export const DIAS_CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export const TIPOS: { id: Tipo; nome: string }[] = [
  { id: 'restaurante', nome: 'Restaurante' },
  { id: 'bar', nome: 'Bar' },
  { id: 'bate_volta', nome: 'Bate-volta' },
  { id: 'viagem', nome: 'Viagem' },
  { id: 'outro', nome: 'Outro' },
]

export function tipoNome(t: Tipo): string {
  return TIPOS.find((x) => x.id === t)?.nome ?? 'Passeio'
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function partes(iso: string) {
  return { y: Number(iso.slice(0, 4)), m: Number(iso.slice(5, 7)), d: Number(iso.slice(8, 10)) }
}

/** "Março 2027" */
export function tituloMes(iso: string): string {
  const { y, m } = partes(iso)
  return `${cap(MESES[m - 1])} ${y}`
}

/** "Sábado, 13 de março de 2027" */
export function dataPorExtenso(iso: string): string {
  const { y, m, d } = partes(iso)
  return `${cap(DIAS[weekdayOf(iso)])}, ${d} de ${MESES[m - 1]} de ${y}`
}

/** "sáb, 13 de fevereiro" */
export function dataAviso(iso: string): string {
  const { m, d } = partes(iso)
  return `${DIAS_CURTOS[weekdayOf(iso)]}, ${d} de ${MESES[m - 1]}`
}

/** "sáb, 13 fev" */
export function dataCurta(iso: string): string {
  const { m, d } = partes(iso)
  return `${DIAS_CURTOS[weekdayOf(iso)]}, ${d} ${MESES_CURTOS[m - 1]}`
}

/** "13/2" */
export function diaMes(iso: string): string {
  const { m, d } = partes(iso)
  return `${d}/${m}`
}

/** "20 a 27 de dezembro de 2027" ou "30 de dezembro a 2 de janeiro" */
export function periodo(inicio: string, fim: string): string {
  const a = partes(inicio)
  const b = partes(fim)
  if (a.y === b.y && a.m === b.m) return `${a.d} a ${b.d} de ${MESES[b.m - 1]} de ${b.y}`
  if (a.y === b.y) return `${a.d} de ${MESES[a.m - 1]} a ${b.d} de ${MESES[b.m - 1]} de ${b.y}`
  return `${a.d} de ${MESES[a.m - 1]} de ${a.y} a ${b.d} de ${MESES[b.m - 1]} de ${b.y}`
}

/** "Sábado, 13 de março" */
export function diaPorExtenso(iso: string): string {
  const { m, d } = partes(iso)
  return `${cap(DIAS[weekdayOf(iso)])}, ${d} de ${MESES[m - 1]}`
}

/** "Em março de 2027" */
export function mesPorExtenso(iso: string): string {
  const { y, m } = partes(iso)
  return `Em ${MESES[m - 1]} de ${y}`
}

/** O que o campo de data mostra: a data por extenso, ou a dica quando está vazio. */
export function textoCampoData(iso: string, dica: string): { texto: string; vazio: boolean } {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? { texto: dataPorExtenso(iso), vazio: false } : { texto: dica, vazio: true }
}
