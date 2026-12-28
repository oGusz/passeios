import { describe, expect, it } from 'vitest'
import { eventoCompra, eventoPasseio, linkAgenda, linkMaps } from '../src/domain/agenda'
import { nivelChuva, resumirClima, textoClima } from '../src/domain/clima'
import { dataAviso, dataPorExtenso, periodo, tituloMes } from '../src/domain/labels'
import { makePasseio } from './factories'

describe('links', () => {
  it('Google Agenda de dia inteiro, com o dia seguinte como fim', () => {
    const url = new URL(linkAgenda({ titulo: 'Ilhabela', inicio: '2027-03-13', detalhes: 'Bate-volta', local: 'Ilhabela, SP' }))
    expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render')
    expect(url.searchParams.get('action')).toBe('TEMPLATE')
    expect(url.searchParams.get('dates')).toBe('20270313/20270314')
    expect(url.searchParams.get('text')).toBe('Ilhabela')
    expect(url.searchParams.get('location')).toBe('Ilhabela, SP')
  })
  it('evento do passeio de vários dias e lembrete de compra', () => {
    const chile = makePasseio({ nome: 'Chile', data: '2027-12-20', data_fim: '2027-12-27', local: 'Santiago, Chile' })
    expect(new URL(linkAgenda(eventoPasseio(chile)!)).searchParams.get('dates')).toBe('20271220/20271228')
    const compra = eventoCompra(chile, '2027-02-20')
    expect(compra.titulo).toBe('Comprar: Chile')
    expect(new URL(linkAgenda(compra)).searchParams.get('dates')).toBe('20270220/20270221')
    expect(eventoPasseio(makePasseio({ quando: 'sem_data', data: null }))).toBeNull()
  })
  it('Maps por busca, sem chave', () => {
    expect(linkMaps('Holambra, SP')).toBe('https://www.google.com/maps/search/?api=1&query=Holambra%2C%20SP')
  })
})

describe('clima', () => {
  it('resume vários anos de dados diários em médias por mês', () => {
    const time: string[] = []
    const chuva: (number | null)[] = []
    const tmax: (number | null)[] = []
    for (const y of [2023, 2024]) {
      for (let d = 1; d <= 31; d++) {
        time.push(`${y}-01-${String(d).padStart(2, '0')}`)
        chuva.push(y === 2023 ? 10 : 20)
        tmax.push(30)
      }
      time.push(`${y}-07-01`); chuva.push(null); tmax.push(18)
    }
    const r = resumirClima({ time, precipitation_sum: chuva, temperature_2m_max: tmax })
    expect(r).toHaveLength(12)
    expect(r[0]).toEqual({ chuva: 465, tmax: 30 })
    expect(r[6]).toEqual({ chuva: 0, tmax: 18 })
    expect(r[3]).toEqual({ chuva: 0, tmax: 0 })
  })
  it('nível de chuva de 1 a 5 e texto do mês', () => {
    expect([10, 45, 100, 150, 260].map((mm) => nivelChuva(mm))).toEqual([1, 2, 3, 4, 5])
    const clima = Array.from({ length: 12 }, () => ({ chuva: 20, tmax: 22 }))
    clima[2] = { chuva: 250, tmax: 29 }
    clima[5] = { chuva: 20, tmax: 16 }
    expect(textoClima(clima, 3)).toBe('Março costuma ter bastante chuva e calor.')
    expect(textoClima(clima, 6)).toBe('Junho costuma ter pouca chuva e frio.')
    expect(textoClima(clima, 1)).toBe('Janeiro costuma ter pouca chuva e temperatura agradável.')
  })
})

describe('datas por extenso', () => {
  it('como nas telas', () => {
    expect(tituloMes('2027-03-01')).toBe('Março 2027')
    expect(dataPorExtenso('2027-03-13')).toBe('Sábado, 13 de março de 2027')
    expect(dataAviso('2027-02-13')).toBe('sáb, 13 de fevereiro')
    expect(periodo('2027-12-20', '2027-12-27')).toBe('20 a 27 de dezembro de 2027')
  })
})
