import { compraAte, REGRAS_PADRAO } from './aviso'
import { daysInMonth, weekdayOf } from './dates'
import { diasDoPasseio } from './lista'
import type { Passeio, Regras } from './types'

/** Semanas de domingo a sábado; null nos espaços antes do dia 1 e depois do último. */
export function gradeMes(ano: number, mes: number): (string | null)[] {
  const prefixo = `${ano}-${String(mes).padStart(2, '0')}-`
  const primeiro = `${prefixo}01`
  const cells: (string | null)[] = Array.from({ length: weekdayOf(primeiro) }, () => null)
  for (let d = 1; d <= daysInMonth(ano, mes); d++) cells.push(prefixo + String(d).padStart(2, '0'))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export interface MarcasDia {
  passeios: Passeio[]
  compras: Passeio[]
}

export interface MarcasMes {
  dias: Record<string, MarcasDia>
  /** passeios marcados só com o mês */
  semDia: Passeio[]
}

export function marcasDoMes(passeios: Passeio[], ano: number, mes: number, regras: Regras = REGRAS_PADRAO): MarcasMes {
  const prefixo = `${ano}-${String(mes).padStart(2, '0')}`
  const dias: Record<string, MarcasDia> = {}
  const dia = (iso: string) => (dias[iso] ??= { passeios: [], compras: [] })
  const semDia: Passeio[] = []
  for (const p of passeios) {
    if (p.quando === 'mes' && p.data?.startsWith(prefixo)) semDia.push(p)
    for (const d of diasDoPasseio(p)) if (d.startsWith(prefixo)) dia(d).passeios.push(p)
    const ate = p.comprado_em ? null : compraAte(p, regras)
    if (ate?.startsWith(prefixo)) dia(ate).compras.push(p)
  }
  return { dias, semDia }
}
