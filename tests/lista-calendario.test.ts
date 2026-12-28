import { describe, expect, it } from 'vitest'
import { algumDia, diasDoPasseio, proximosPorMes } from '../src/domain/lista'
import { gradeMes, marcasDoMes } from '../src/domain/calendario'
import { makePasseio } from './factories'

const pacote = (valor: number) => [{ nome: 'Pacote', valor, por: 'grupo' as const, tipo: 'valor' as const }]
const ilhabela = makePasseio({ id: 'ilha', nome: 'Ilhabela', data: '2027-03-13', custos: pacote(678) })
const mocoto = makePasseio({ id: 'moco', nome: 'Mocotó', tipo: 'restaurante', data: '2027-03-26', custos: pacote(240) })
const holambra = makePasseio({ id: 'hol', nome: 'Holambra', quando: 'mes', data: '2027-03-01' })
const chile = makePasseio({ id: 'chile', nome: 'Chile', tipo: 'viagem', data: '2027-12-20', data_fim: '2027-12-27', internacional: true })
const semData = makePasseio({ id: 'tab', nome: 'Tabuleiro', quando: 'sem_data', data: null, created_at: '2027-01-02T00:00:00Z' })
const semData2 = makePasseio({ id: 'bon', nome: 'Bonete', quando: 'sem_data', data: null, created_at: '2027-01-05T00:00:00Z' })
const passado = makePasseio({ id: 'old', nome: 'Antigo', data: '2027-01-02' })
const todos = [chile, holambra, mocoto, semData, ilhabela, passado, semData2]

describe('próximos por mês', () => {
  it('agrupa por mês, com o "só o mês" no fim do mês, e esconde o que já passou e o sem data', () => {
    const grupos = proximosPorMes(todos, '2027-01-24')
    expect(grupos.map((g) => [g.titulo, g.itens.map((p) => p.id)])).toEqual([
      ['Março 2027', ['ilha', 'moco', 'hol']],
      ['Dezembro 2027', ['chile']],
    ])
  })
  it('passeio de vários dias continua na lista até o último dia; só o mês até o fim do mês', () => {
    expect(proximosPorMes([chile], '2027-12-25')).toHaveLength(1)
    expect(proximosPorMes([holambra], '2027-03-31')).toHaveLength(1)
    expect(proximosPorMes([holambra], '2027-04-01')).toHaveLength(0)
  })
})

describe('algum dia', () => {
  it('só os sem data, do salvo mais recente para o mais antigo', () => {
    expect(algumDia(todos).map((p) => p.id)).toEqual(['bon', 'tab'])
  })
})

describe('dias do passeio', () => {
  it('vários dias marcam todos; só o mês não marca dia', () => {
    expect(diasDoPasseio(chile)).toHaveLength(8)
    expect(diasDoPasseio(ilhabela)).toEqual(['2027-03-13'])
    expect(diasDoPasseio(holambra)).toEqual([])
  })
})

describe('calendário', () => {
  it('março de 2027 começa na segunda, semana começando no domingo', () => {
    const grade = gradeMes(2027, 3)
    expect(grade.length % 7).toBe(0)
    expect(grade.slice(0, 2)).toEqual([null, '2027-03-01'])
    expect(grade.filter(Boolean)).toHaveLength(31)
  })
  it('marca passeios e dias de comprar do mês, e separa o "só o mês"', () => {
    const marcas = marcasDoMes([ilhabela, mocoto, holambra, chile], 2027, 3)
    expect(Object.keys(marcas.dias).sort()).toEqual(['2027-03-13', '2027-03-19', '2027-03-26'])
    expect(marcas.dias['2027-03-19'].compras.map((p) => p.id)).toEqual(['moco'])
    expect(marcas.dias['2027-03-13'].passeios.map((p) => p.id)).toEqual(['ilha'])
    expect(marcas.semDia.map((p) => p.id)).toEqual(['hol'])
    const dez = marcasDoMes([chile], 2027, 12)
    expect(Object.keys(dez.dias)).toHaveLength(8)
  })
  it('compra já feita não marca dia de comprar', () => {
    const marcas = marcasDoMes([{ ...mocoto, comprado_em: '2027-03-01T00:00:00Z' }], 2027, 3)
    expect(marcas.dias['2027-03-19']).toBeUndefined()
  })
})
