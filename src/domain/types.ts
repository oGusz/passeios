export type Tipo = 'restaurante' | 'bar' | 'bate_volta' | 'viagem' | 'outro'
export type Quando = 'sem_data' | 'mes' | 'dia'

export interface Custo {
  nome: string
  valor: number | null
  /** por pessoa (vezes as pessoas) ou do grupo todo (uma vez só) */
  por: 'pessoa' | 'grupo'
  /** 'valor' aparece em Valor; 'extra' aparece em Não incluso */
  tipo: 'valor' | 'extra'
}

export interface Link {
  url: string
  titulo: string
}

/** Média de um mês: chuva somada no mês (mm) e máxima média do dia (°C). */
export interface ClimaMes {
  chuva: number
  tmax: number
}

export interface Passeio {
  id: string
  grupo_id: string
  nome: string
  tipo: Tipo
  quando: Quando
  /** dia certo: o dia; só o mês: dia 1 do mês; sem data: null */
  data: string | null
  /** último dia, para passeio de vários dias */
  data_fim: string | null
  pessoas: number
  internacional: boolean
  custos: Custo[]
  inclui: string[]
  links: Link[]
  local: string | null
  /** 1 = janeiro … 12 = dezembro */
  melhor_meses: number[]
  clima: ClimaMes[] | null
  anotacao: string | null
  comprado_em: string | null
  created_at: string
}

export interface Antecedencia {
  dias: number
  meses: number
}

export interface Faixa extends Antecedencia {
  /** até este total (inclusive); null = acima da última faixa */
  limite: number | null
}

export interface Regras {
  faixas: Faixa[]
  internacional: Antecedencia
}

export interface Grupo {
  id: string
  nome: string
  codigo: string
  regras: Regras | null
}

export interface Membro {
  id: string
  grupo_id: string
  user_id: string
  nome: string
  entrou_em: string
}
