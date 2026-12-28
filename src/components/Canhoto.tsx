import { foraDaEpoca, mesesCurtos } from '../domain/epoca'
import { DIAS_CURTOS, MESES_CURTOS, tipoNome } from '../domain/labels'
import { weekdayOf } from '../domain/dates'
import { formatBRL, resumoValor } from '../domain/money'
import type { Passeio } from '../domain/types'
import Icone from './Icone'

/** O passeio como um canhoto de passagem: data à esquerda, picote, nome à direita. */
export default function Canhoto({ p, onAbrir }: { p: Passeio; onAbrir: () => void }) {
  const { total, pessoas } = resumoValor(p)
  const fora = foraDaEpoca(p)
  const d = p.data
  const fim = p.data_fim && d && p.data_fim !== d ? p.data_fim : null
  const meta = [total > 0 ? formatBRL(total) : null, `${pessoas} ${pessoas === 1 ? 'pessoa' : 'pessoas'}`].filter(Boolean).join(' · ')
  return (
    <button type="button" className="canhoto" onClick={onAbrir}>
      <span className="canhoto-data">
        {p.quando === 'mes' && d ? (
          <>
            <span className="mes-nome">{MESES_CURTOS[Number(d.slice(5, 7)) - 1]}</span>
            <small>sem dia</small>
          </>
        ) : d ? (
          <>
            <small>{DIAS_CURTOS[weekdayOf(d)]}</small>
            <span className="num">{Number(d.slice(8, 10))}</span>
            <small className="forte">
              {fim ? `a ${Number(fim.slice(8, 10))} ${MESES_CURTOS[Number(fim.slice(5, 7)) - 1]}` : MESES_CURTOS[Number(d.slice(5, 7)) - 1]}
            </small>
          </>
        ) : null}
      </span>
      <span className="furo cima" aria-hidden="true" />
      <span className="furo baixo" aria-hidden="true" />
      <span className="canhoto-corpo">
        <span className="tipo">{tipoNome(p.tipo)}{p.internacional ? ' · internacional' : ''}</span>
        <strong>{p.nome}</strong>
        <span className="pequeno">{meta}</span>
        {fora && (
          <span className="etiqueta epoca"><Icone nome="aviso" tamanho={15} espessura={2.2} />Melhor em {mesesCurtos(p.melhor_meses)}</span>
        )}
        {p.comprado_em && <span className="etiqueta ok"><Icone nome="ok" tamanho={15} espessura={2.4} />Comprado</span>}
      </span>
    </button>
  )
}
