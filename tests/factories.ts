import type { Passeio } from '../src/domain/types'

export function makePasseio(over: Partial<Passeio> = {}): Passeio {
  return {
    id: 'p1',
    grupo_id: 'g1',
    nome: 'Ilhabela',
    tipo: 'bate_volta',
    quando: 'dia',
    data: '2027-03-13',
    data_fim: null,
    pessoas: 2,
    internacional: false,
    custos: [],
    inclui: [],
    links: [],
    local: null,
    melhor_meses: [],
    clima: null,
    anotacao: null,
    comprado_em: null,
    created_at: '2026-12-27T12:00:00Z',
    ...over,
  }
}
