import { useMemo, useState } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import { gradeMes, marcasDoMes } from '../domain/calendario'
import { dataPorExtenso, diaPorExtenso, tipoNome, tituloMes } from '../domain/labels'
import { mesesCurtos } from '../domain/epoca'
import { formatBRL, resumoValor } from '../domain/money'
import Icone from '../components/Icone'
import { comTransicao } from '../lib/transicao'

export default function Calendario({ g, onAbrir }: { g: EstadoGrupo; onAbrir: (id: string) => void }) {
  const [ano, setAno] = useState(Number(g.hoje.slice(0, 4)))
  const [mes, setMes] = useState(Number(g.hoje.slice(5, 7)))
  const [dia, setDia] = useState(g.hoje)
  const grade = useMemo(() => gradeMes(ano, mes), [ano, mes])
  const marcas = useMemo(() => marcasDoMes(g.passeios, ano, mes, g.regras), [g.passeios, ano, mes, g.regras])

  function andar(n: number) {
    const m = mes - 1 + n
    const a = ano + Math.floor(m / 12)
    const novo = ((m % 12) + 12) % 12 + 1
    comTransicao(n > 0 ? 'proximo' : 'anterior', () => {
      setAno(a)
      setMes(novo)
      setDia(`${a}-${String(novo).padStart(2, '0')}-01`)
    })
  }

  const doDia = marcas.dias[dia]
  return (
    <>
      <section className="cartao calendario" aria-label="Calendário">
        <div className="cal-topo">
          <button type="button" className="icone-botao" aria-label="Mês anterior" onClick={() => andar(-1)}><Icone nome="voltar" espessura={2.2} /></button>
          <h2>{tituloMes(`${ano}-${String(mes).padStart(2, '0')}-01`)}</h2>
          <button type="button" className="icone-botao" aria-label="Próximo mês" onClick={() => andar(1)}><Icone nome="seguir" espessura={2.2} /></button>
        </div>
        <div className="cal-semana" aria-hidden="true">
          <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
        </div>
        <div className="cal-grade">
          {grade.map((iso, i) => {
            if (!iso) return <span key={`v${i}`} />
            const m = marcas.dias[iso]
            const temPasseio = !!m?.passeios.length
            const temCompra = !!m?.compras.length
            const rotulo = `${dataPorExtenso(iso)}${temPasseio ? ', tem passeio' : ''}${temCompra ? ', dia de comprar' : ''}`
            return (
              <button key={iso} type="button" aria-label={rotulo} aria-pressed={iso === dia}
                className={`cal-dia${temPasseio || temCompra ? ' tem' : ''}${iso === g.hoje ? ' hoje' : ''}`} onClick={() => setDia(iso)}>
                <span className="n">{Number(iso.slice(8, 10))}</span>
                <span className={`marca${temPasseio ? ' passeio' : temCompra ? ' compra' : ''}`} aria-hidden="true" />
              </button>
            )
          })}
        </div>
        <div className="legenda">
          <span><span aria-hidden="true" className="cal-dia" style={{ height: 'auto' }}><span className="marca passeio" /></span>passeio</span>
          <span><span aria-hidden="true" className="cal-dia" style={{ height: 'auto' }}><span className="marca compra" /></span>comprar até</span>
        </div>
      </section>

      {marcas.semDia.map((p) => (
        <button key={p.id} type="button" className="sem-dia" onClick={() => onAbrir(p.id)}>
          <span className="pequeno">Neste mês, sem dia:</span>
          <strong style={{ flex: 1 }}>{p.nome}</strong>
          {p.melhor_meses.length > 0 && !p.melhor_meses.includes(mes) && (
            <span className="etiqueta epoca"><Icone nome="aviso" tamanho={13} espessura={2.4} />{mesesCurtos(p.melhor_meses)}</span>
          )}
        </button>
      ))}

      <h2 className="secao">{diaPorExtenso(dia)}</h2>
      {!doDia && <p className="vazio" style={{ marginTop: 0 }}>Nada marcado neste dia.</p>}
      <ul className="lista">
        {doDia?.passeios.map((p) => (
          <li key={`p${p.id}`}>
            <button type="button" className="linha-compra" onClick={() => onAbrir(p.id)}>
              <span className="icone-quadrado"><Icone nome="canhoto" tamanho={22} /></span>
              <span className="linha-texto">
                <span className="tipo">{tipoNome(p.tipo)}</span>
                <strong>{p.nome}</strong>
                {resumoValor(p).total > 0 && <span className="pequeno">{formatBRL(resumoValor(p).total)}</span>}
              </span>
              <Icone nome="seguir" />
            </button>
          </li>
        ))}
        {doDia?.compras.map((p) => (
          <li key={`c${p.id}`}>
            <button type="button" className="linha-compra" onClick={() => onAbrir(p.id)}>
              <span className="icone-quadrado aviso"><Icone nome="canhoto" tamanho={22} /></span>
              <span className="linha-texto">
                <span className="tipo" style={{ color: 'var(--aviso-tinta)' }}>Último dia para comprar</span>
                <strong>{p.nome}</strong>
                {resumoValor(p).total > 0 && <span className="pequeno">{formatBRL(resumoValor(p).total)}</span>}
              </span>
              <Icone nome="seguir" />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
