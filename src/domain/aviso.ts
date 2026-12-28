import { addDays, addMonths, diffDays } from './dates'
import { resumoValor } from './money'
import type { Antecedencia, Passeio, Regras } from './types'

export const REGRAS_PADRAO: Regras = {
  faixas: [
    { limite: 300, dias: 7, meses: 0 },
    { limite: 1500, dias: 0, meses: 1 },
    { limite: 5000, dias: 0, meses: 3 },
    { limite: null, dias: 0, meses: 10 },
  ],
  internacional: { dias: 0, meses: 10 },
}

/** Quanto antes avisar. Sem valor e nacional: sem aviso. */
export function antecedencia(total: number, internacional: boolean, regras: Regras = REGRAS_PADRAO): Antecedencia | null {
  if (internacional) return { dias: regras.internacional.dias, meses: regras.internacional.meses }
  if (!(total > 0)) return null
  const faixa = regras.faixas.find((f) => f.limite === null || total <= f.limite) ?? regras.faixas[regras.faixas.length - 1]
  return faixa ? { dias: faixa.dias, meses: faixa.meses } : null
}

export function antecedenciaTexto(a: Antecedencia): string {
  if (a.meses > 0) return a.meses === 1 ? '1 mês antes' : `${a.meses} meses antes`
  if (a.dias % 7 === 0 && a.dias > 0) return a.dias === 7 ? '1 semana antes' : `${a.dias / 7} semanas antes`
  return a.dias === 1 ? '1 dia antes' : `${a.dias} dias antes`
}

export function subtrair(iso: string, a: Antecedencia): string {
  return addDays(addMonths(iso, -a.meses), -a.dias)
}

export function compraAte(p: Passeio, regras: Regras = REGRAS_PADRAO): string | null {
  if (p.quando === 'sem_data' || !p.data) return null
  const a = antecedencia(resumoValor(p).total, p.internacional, regras)
  return a ? subtrair(p.data, a) : null
}

export interface ItemComprar {
  passeio: Passeio
  ate: string
  vencido: boolean
}

/** Último dia em que o passeio ainda está por vir. */
export function fimDoPasseio(p: Pick<Passeio, 'quando' | 'data' | 'data_fim'>): string | null {
  if (!p.data) return null
  if (p.data_fim) return p.data_fim
  if (p.quando === 'mes') return addDays(addMonths(p.data, 1), -1)
  return p.data
}

/** `regras` pode ser uma só ou, com várias listas, a regra da lista de cada passeio. */
export function comprarLogo(passeios: Passeio[], hoje: string, regras: Regras | ((p: Passeio) => Regras) = REGRAS_PADRAO): ItemComprar[] {
  const regraDe = typeof regras === 'function' ? regras : () => regras
  const limite = addDays(hoje, 30)
  const itens: ItemComprar[] = []
  for (const p of passeios) {
    if (p.comprado_em) continue
    const fim = fimDoPasseio(p)
    if (!fim || fim < hoje) continue
    const ate = compraAte(p, regraDe(p))
    if (!ate || ate > limite) continue
    itens.push({ passeio: p, ate, vencido: ate < hoje })
  }
  return itens.sort((a, b) => a.ate.localeCompare(b.ate) || a.passeio.nome.localeCompare(b.passeio.nome, 'pt-BR'))
}

export function faltaTexto(ate: string, hoje: string): string {
  const d = diffDays(hoje, ate)
  if (d < 0) return 'prazo passou'
  if (d === 0) return 'hoje'
  if (d === 1) return 'amanhã'
  if (d < 14) return `em ${d} dias`
  if (d < 60) return `em ${Math.round(d / 7)} semanas`
  return `em ${Math.round(d / 30)} meses`
}
