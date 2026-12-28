import { addDays } from './dates'
import { tipoNome } from './labels'
import type { Passeio } from './types'

export interface Evento {
  titulo: string
  inicio: string
  /** último dia (inclusive) */
  fim?: string
  detalhes?: string
  local?: string
}

const compacta = (iso: string) => iso.replace(/-/g, '')

/** Link que abre o Google Agenda com um evento de dia inteiro já preenchido. */
export function linkAgenda(e: Evento): string {
  const fim = addDays(e.fim && e.fim >= e.inicio ? e.fim : e.inicio, 1)
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.titulo, dates: `${compacta(e.inicio)}/${compacta(fim)}` })
  if (e.detalhes) q.set('details', e.detalhes)
  if (e.local) q.set('location', e.local)
  return `https://calendar.google.com/calendar/render?${q.toString()}`
}

export function linkMaps(local: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(local)}`
}

export function eventoPasseio(p: Passeio): Evento | null {
  if (!p.data || p.quando === 'sem_data') return null
  return {
    titulo: p.quando === 'mes' ? `${p.nome} (neste mês)` : p.nome,
    inicio: p.data,
    fim: p.quando === 'dia' ? p.data_fim ?? undefined : undefined,
    detalhes: tipoNome(p.tipo),
    local: p.local ?? undefined,
  }
}

export function eventoCompra(p: Passeio, ate: string): Evento {
  return { titulo: `Comprar: ${p.nome}`, inicio: ate, detalhes: `Prazo para comprar ou reservar ${p.nome}.` }
}
