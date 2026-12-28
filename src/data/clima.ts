import { resumirClima, type DiarioOpenMeteo } from '../domain/clima'
import type { ClimaMes } from '../domain/types'

/** "Holambra, SP" → "Holambra"; a busca do Open-Meteo procura pelo nome do lugar. */
export function nomeParaBusca(local: string): string {
  return local.split(',')[0].trim()
}

/** Média de chuva e temperatura por mês dos últimos 10 anos (Open-Meteo, grátis para uso pessoal). */
export async function buscarClima(local: string, internacional: boolean): Promise<ClimaMes[] | null> {
  const nome = nomeParaBusca(local)
  if (!nome) return null
  const geo = new URL('https://geocoding-api.open-meteo.com/v1/search')
  geo.search = new URLSearchParams({ name: nome, count: '1', language: 'pt', format: 'json', ...(internacional ? {} : { countryCode: 'BR' }) }).toString()
  const g = await fetch(geo).then((r) => (r.ok ? r.json() : null))
  const lugar = g?.results?.[0]
  if (!lugar) return null
  const arq = new URL('https://archive-api.open-meteo.com/v1/archive')
  arq.search = new URLSearchParams({
    latitude: String(lugar.latitude), longitude: String(lugar.longitude),
    start_date: '2015-01-01', end_date: '2024-12-31',
    daily: 'precipitation_sum,temperature_2m_max', timezone: 'auto',
  }).toString()
  const d = await fetch(arq).then((r) => (r.ok ? r.json() : null))
  if (!d?.daily?.time) return null
  return resumirClima(d.daily as DiarioOpenMeteo)
}
