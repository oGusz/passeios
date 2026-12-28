import { MESES } from './labels'
import type { ClimaMes } from './types'

export interface DiarioOpenMeteo {
  time: string[]
  precipitation_sum: (number | null)[]
  temperature_2m_max: (number | null)[]
}

/** Média de vários anos: chuva somada em cada mês e a máxima média do dia. */
export function resumirClima(d: DiarioOpenMeteo): ClimaMes[] {
  const chuvaAnoMes = new Map<string, number>()
  const tmaxSoma = Array(12).fill(0)
  const tmaxN = Array(12).fill(0)
  d.time.forEach((t, i) => {
    const m = Number(t.slice(5, 7)) - 1
    const chave = t.slice(0, 7)
    const c = d.precipitation_sum[i]
    chuvaAnoMes.set(chave, (chuvaAnoMes.get(chave) ?? 0) + (typeof c === 'number' ? c : 0))
    const tx = d.temperature_2m_max[i]
    if (typeof tx === 'number') {
      tmaxSoma[m] += tx
      tmaxN[m] += 1
    }
  })
  const chuvaSoma = Array(12).fill(0)
  const chuvaN = Array(12).fill(0)
  for (const [chave, total] of chuvaAnoMes) {
    const m = Number(chave.slice(5, 7)) - 1
    chuvaSoma[m] += total
    chuvaN[m] += 1
  }
  return Array.from({ length: 12 }, (_, m) => ({
    chuva: chuvaN[m] ? Math.round(chuvaSoma[m] / chuvaN[m]) : 0,
    tmax: tmaxN[m] ? Math.round(tmaxSoma[m] / tmaxN[m]) : 0,
  }))
}

/** 1 = pouca chuva … 5 = muita chuva, em milímetros no mês. */
export function nivelChuva(mm: number): number {
  if (mm < 30) return 1
  if (mm < 60) return 2
  if (mm < 120) return 3
  if (mm < 200) return 4
  return 5
}

export function textoClima(clima: ClimaMes[], mes: number): string {
  const c = clima[mes - 1]
  const n = nivelChuva(c.chuva)
  const chuva = n >= 4 ? 'bastante chuva' : n === 3 ? 'chuva moderada' : 'pouca chuva'
  const temp = c.tmax >= 28 ? 'calor' : c.tmax <= 18 ? 'frio' : 'temperatura agradável'
  const nome = MESES[mes - 1]
  return `${nome.charAt(0).toUpperCase() + nome.slice(1)} costuma ter ${chuva} e ${temp}.`
}
