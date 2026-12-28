import { todayISO } from '../domain/dates'
import { estacaoDe, type Estacao } from '../domain/estacao'

const KEY = 'passeios-cores-estacao'

/** Cor principal de cada estação, para a barra do navegador (claro / escuro). */
export const COR_BARRA: Record<Estacao, [string, string]> = {
  verao: ['#B93C0B', '#0F141C'],
  outono: ['#8E2B40', '#0F141C'],
  inverno: ['#6A3FA0', '#0F141C'],
  primavera: ['#B4236E', '#0F141C'],
}

export function parseCoresEstacao(value: string | null): boolean {
  return value !== '0'
}

export function estacaoDoApp(ligado: boolean, hoje: string): Estacao {
  return ligado ? estacaoDe(hoje) : 'verao'
}

export function readCoresEstacao(): boolean {
  try {
    return parseCoresEstacao(localStorage.getItem(KEY))
  } catch {
    return true
  }
}

export function applyEstacao(ligado: boolean, hoje: string = todayISO()): Estacao {
  const e = estacaoDoApp(ligado, hoje)
  document.documentElement.setAttribute('data-estacao', e)
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    const escuro = m.getAttribute('media')?.includes('dark')
    m.setAttribute('content', COR_BARRA[e][escuro ? 1 : 0])
  })
  return e
}

export function saveCoresEstacao(ligado: boolean): Estacao {
  try {
    localStorage.setItem(KEY, ligado ? '1' : '0')
  } catch {
    // Sem armazenamento: vale até fechar o app.
  }
  return applyEstacao(ligado)
}
