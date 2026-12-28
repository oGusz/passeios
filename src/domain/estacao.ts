export type Estacao = 'verao' | 'outono' | 'inverno' | 'primavera'

export const ESTACOES: Record<Estacao, { nome: string; cor: string }> = {
  verao: { nome: 'Verão', cor: 'laranja pôr do sol' },
  outono: { nome: 'Outono', cor: 'vinho' },
  inverno: { nome: 'Inverno', cor: 'roxo-ipê' },
  primavera: { nome: 'Primavera', cor: 'rosa' },
}

/** Hemisfério sul, por datas fixas. */
export function estacaoDe(iso: string): Estacao {
  const md = Number(iso.slice(5, 7)) * 100 + Number(iso.slice(8, 10))
  if (md >= 1221 || md <= 319) return 'verao'
  if (md <= 620) return 'outono'
  if (md <= 921) return 'inverno'
  return 'primavera'
}
