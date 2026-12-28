import { describe, expect, it } from 'vitest'
import { antecedencia, antecedenciaTexto, compraAte, comprarLogo, faltaTexto, REGRAS_PADRAO, subtrair } from '../src/domain/aviso'
import { makePasseio } from './factories'

const pacote = (valor: number) => [{ nome: 'Pacote', valor, por: 'grupo' as const, tipo: 'valor' as const }]

describe('antecedência pelo total', () => {
  it('segue as faixas combinadas', () => {
    expect(antecedencia(240, false)).toEqual({ dias: 7, meses: 0 })
    expect(antecedencia(300, false)).toEqual({ dias: 7, meses: 0 })
    expect(antecedencia(678, false)).toEqual({ dias: 0, meses: 1 })
    expect(antecedencia(4000, false)).toEqual({ dias: 0, meses: 3 })
    expect(antecedencia(9800, false)).toEqual({ dias: 0, meses: 10 })
  })
  it('internacional é 10 meses, mesmo sem valor; sem valor e nacional não tem aviso', () => {
    expect(antecedencia(0, true)).toEqual({ dias: 0, meses: 10 })
    expect(antecedencia(300, true)).toEqual({ dias: 0, meses: 10 })
    expect(antecedencia(0, false)).toBeNull()
  })
  it('regras editadas pelo grupo valem', () => {
    const regras = { ...REGRAS_PADRAO, faixas: [{ limite: null, dias: 0, meses: 2 }] }
    expect(antecedencia(50, false, regras)).toEqual({ dias: 0, meses: 2 })
  })
  it('texto da antecedência', () => {
    expect(antecedenciaTexto({ dias: 7, meses: 0 })).toBe('1 semana antes')
    expect(antecedenciaTexto({ dias: 14, meses: 0 })).toBe('2 semanas antes')
    expect(antecedenciaTexto({ dias: 3, meses: 0 })).toBe('3 dias antes')
    expect(antecedenciaTexto({ dias: 0, meses: 1 })).toBe('1 mês antes')
    expect(antecedenciaTexto({ dias: 0, meses: 10 })).toBe('10 meses antes')
  })
})

describe('data de comprar', () => {
  it('voltar meses cai num dia que existe', () => {
    expect(subtrair('2027-03-31', { dias: 0, meses: 1 })).toBe('2027-02-28')
    expect(subtrair('2028-03-31', { dias: 0, meses: 1 })).toBe('2028-02-29')
    expect(subtrair('2027-12-31', { dias: 0, meses: 10 })).toBe('2027-02-28')
    expect(subtrair('2027-03-13', { dias: 7, meses: 0 })).toBe('2027-03-06')
  })
  it('Ilhabela de R$ 678 em 13/3: comprar até 13/2', () => {
    expect(compraAte(makePasseio({ custos: pacote(678) }))).toBe('2027-02-13')
  })
  it('Chile internacional em 20/12/2027: comprar até 20/2/2027', () => {
    expect(compraAte(makePasseio({ data: '2027-12-20', data_fim: '2027-12-27', internacional: true }))).toBe('2027-02-20')
  })
  it('só o mês conta do dia 1; sem data ou sem valor não tem aviso', () => {
    expect(compraAte(makePasseio({ quando: 'mes', data: '2027-03-01', custos: pacote(678) }))).toBe('2027-02-01')
    expect(compraAte(makePasseio({ quando: 'sem_data', data: null, custos: pacote(678) }))).toBeNull()
    expect(compraAte(makePasseio({ custos: [] }))).toBeNull()
  })
})

describe('comprar logo', () => {
  const hoje = '2027-01-24'
  const ilhabela = makePasseio({ id: 'ilha', custos: pacote(678) })
  const chile = makePasseio({ id: 'chile', data: '2027-12-20', data_fim: '2027-12-27', internacional: true })
  const longe = makePasseio({ id: 'longe', data: '2027-09-10', custos: pacote(678) })
  it('mostra o que vence nos próximos 30 dias, do mais urgente', () => {
    expect(comprarLogo([chile, longe, ilhabela], hoje).map((c) => [c.passeio.id, c.ate])).toEqual([
      ['ilha', '2027-02-13'],
      ['chile', '2027-02-20'],
    ])
  })
  it('com várias listas, cada prazo usa a antecedência da lista do passeio', () => {
    const doCasal = { ...ilhabela, id: 'casal', grupo_id: 'g-casal' }
    const dosAmigos = { ...ilhabela, id: 'amigos', grupo_id: 'g-amigos' }
    const doisMeses = { ...REGRAS_PADRAO, faixas: REGRAS_PADRAO.faixas.map((f) => ({ ...f, dias: 0, meses: 2 })) }
    const regrasDe = (p: { grupo_id: string }) => (p.grupo_id === 'g-amigos' ? doisMeses : REGRAS_PADRAO)
    const itens = comprarLogo([doCasal, dosAmigos], hoje, regrasDe)
    expect(itens.map((c) => [c.passeio.id, c.ate])).toEqual([
      ['amigos', '2027-01-13'],
      ['casal', '2027-02-13'],
    ])
    expect(itens[0].ate).not.toBe(itens[1].ate)
  })
  it('já comprado sai; prazo vencido continua, marcado; passeio que já passou sai', () => {
    const comprado = { ...ilhabela, comprado_em: '2027-01-20T10:00:00Z' }
    expect(comprarLogo([comprado], hoje)).toEqual([])
    expect(comprarLogo([ilhabela], '2027-02-20')[0]).toMatchObject({ vencido: true })
    expect(comprarLogo([ilhabela], '2027-03-14')).toEqual([])
    expect(comprarLogo([chile], '2027-12-22')).toHaveLength(1)
  })
})

describe('quanto falta', () => {
  it('fala do jeito da gente', () => {
    expect(faltaTexto('2027-01-24', '2027-01-24')).toBe('hoje')
    expect(faltaTexto('2027-01-25', '2027-01-24')).toBe('amanhã')
    expect(faltaTexto('2027-01-29', '2027-01-24')).toBe('em 5 dias')
    expect(faltaTexto('2027-02-13', '2027-01-24')).toBe('em 3 semanas')
    expect(faltaTexto('2027-05-24', '2027-01-24')).toBe('em 4 meses')
    expect(faltaTexto('2027-01-20', '2027-01-24')).toBe('prazo passou')
  })
})
