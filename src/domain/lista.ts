import { fimDoPasseio } from './aviso'
import { addDays } from './dates'
import { tituloMes } from './labels'
import type { Passeio } from './types'

export interface GrupoMes {
  mes: string
  titulo: string
  itens: Passeio[]
}

/** "Só o mês" vai para o fim do mês dele; com dia, pela data. */
function chave(p: Passeio): string {
  return p.quando === 'mes' ? `${p.data!.slice(0, 7)}-32` : p.data!
}

export function proximosPorMes(passeios: Passeio[], hoje: string): GrupoMes[] {
  const vindo = passeios
    .filter((p) => p.quando !== 'sem_data' && p.data && (fimDoPasseio(p) ?? '') >= hoje)
    .sort((a, b) => chave(a).localeCompare(chave(b)) || a.nome.localeCompare(b.nome, 'pt-BR'))
  const grupos: GrupoMes[] = []
  for (const p of vindo) {
    const mes = p.data!.slice(0, 7)
    let g = grupos[grupos.length - 1]
    if (!g || g.mes !== mes) {
      g = { mes, titulo: tituloMes(`${mes}-01`), itens: [] }
      grupos.push(g)
    }
    g.itens.push(p)
  }
  return grupos
}

export function algumDia(passeios: Passeio[]): Passeio[] {
  return passeios.filter((p) => p.quando === 'sem_data').sort((a, b) => b.created_at.localeCompare(a.created_at))
}

/** Dias marcados no calendário: do primeiro ao último (até 60 dias). */
export function diasDoPasseio(p: Passeio): string[] {
  if (p.quando !== 'dia' || !p.data) return []
  const fim = p.data_fim && p.data_fim >= p.data ? p.data_fim : p.data
  const dias: string[] = []
  for (let d = p.data; d <= fim && dias.length < 60; d = addDays(d, 1)) dias.push(d)
  return dias
}
