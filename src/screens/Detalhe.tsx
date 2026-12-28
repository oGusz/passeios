import { useEffect, useRef, useState } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import { friendlyError, marcarComprado, mudarData, salvarClima } from '../data/api'
import { buscarClima } from '../data/clima'
import { antecedencia, antecedenciaTexto, compraAte, faltaTexto } from '../domain/aviso'
import { eventoCompra, eventoPasseio, linkAgenda, linkMaps } from '../domain/agenda'
import { nivelChuva, textoClima } from '../domain/clima'
import { acabouDeComprar } from '../domain/compra'
import { addDays, diffDays } from '../domain/dates'
import { foraDaEpoca, mesDoPasseio, mesesPorExtenso, sugerirData } from '../domain/epoca'
import { dataAviso, dataPorExtenso, diaMes, MESES, MESES_CURTOS, mesPorExtenso, periodo, tipoNome } from '../domain/labels'
import { formatBRL, resumoValor } from '../domain/money'
import type { Passeio } from '../domain/types'
import Icone from '../components/Icone'

function quandoTexto(p: Passeio): string {
  if (p.quando === 'sem_data' || !p.data) return 'Sem data · está em Algum dia'
  if (p.quando === 'mes') return mesPorExtenso(p.data)
  if (p.data_fim && p.data_fim !== p.data) return periodo(p.data, p.data_fim)
  return dataPorExtenso(p.data)
}

function dominio(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url }
}

export default function Detalhe({ g, p, onFechar, onEditar }: { g: EstadoGrupo; p: Passeio; onFechar: () => void; onEditar: () => void }) {
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  // O carimbo só bate quando o passeio é marcado como comprado com a tela aberta.
  const compraAntes = useRef<string | null | undefined>(undefined)
  const [carimbando, setCarimbando] = useState(false)
  useEffect(() => {
    if (acabouDeComprar(compraAntes.current, p.comprado_em)) {
      setCarimbando(true)
      try { navigator.vibrate?.(35) } catch { /* sem vibração */ }
    } else if (!p.comprado_em) setCarimbando(false)
    compraAntes.current = p.comprado_em
  }, [p.comprado_em])
  const r = resumoValor(p)
  const ate = compraAte(p, g.regras)
  const ant = antecedencia(r.total, p.internacional, g.regras)
  const mes = mesDoPasseio(p)
  const valores = p.custos.filter((c) => c.tipo === 'valor')
  const extras = p.custos.filter((c) => c.tipo === 'extra')
  const evento = eventoPasseio(p)
  const sugestao = foraDaEpoca(p) ? sugerirData(p, g.hoje) : null

  async function agir(fn: () => Promise<unknown>) {
    setOcupado(true)
    setErro('')
    try {
      await fn()
      await g.reload()
    } catch (e) {
      setErro(friendlyError(e))
    } finally {
      setOcupado(false)
    }
  }

  const verClima = () => agir(async () => {
    const clima = await buscarClima(p.local ?? p.nome, p.internacional)
    if (!clima) throw new Error('Não encontramos o clima desse lugar.')
    await salvarClima(p.id, clima)
  })

  const preco = (v: number | null, por: 'pessoa' | 'grupo') =>
    v ? <span style={{ whiteSpace: 'nowrap' }}>{formatBRL(v)} <span className="pequeno">{por === 'pessoa' ? 'por pessoa' : 'total'}</span></span> : <span className="pequeno">sem preço</span>

  return (
    <main className="app sem-abas">
      <div className="barra-volta">
        <button type="button" className="voltar" onClick={onFechar}><Icone nome="voltar" tamanho={22} espessura={2.2} />Voltar</button>
        <button type="button" className="botao-pequeno" style={{ background: 'var(--cartao)', color: 'var(--tinta)', border: '1px solid var(--linha)' }} onClick={onEditar}>Editar</button>
      </div>

      <header style={{ paddingTop: 10 }}>
        <div className="chips" style={{ gap: 6 }}>
          <span className="etiqueta marca">{tipoNome(p.tipo)}</span>
          {p.internacional && <span className="etiqueta clima">Internacional</span>}
        </div>
        <h1 className="titulo-grande">{p.nome}</h1>
        <p style={{ margin: 0, fontSize: 16 }}>{quandoTexto(p)}</p>
        <p className="pequeno" style={{ margin: '2px 0 0' }}>{r.pessoas} {r.pessoas === 1 ? 'pessoa' : 'pessoas'}{p.local ? ` · ${p.local}` : ''}</p>
      </header>

      {erro && <p className="erro" role="alert">{erro}</p>}

      {p.comprado_em ? (
        <div className={`comprado${carimbando ? ' carimbando' : ''}`} role="status">
          <span className="furo-lado esq" aria-hidden="true" />
          <span className="furo-lado dir" aria-hidden="true" />
          <span className="carimbo" aria-hidden="true"><Icone nome="ok" tamanho={18} espessura={2.6} />Comprado</span>
          <span className="comprado-quando"><span className="so-leitor">Comprado </span>em {diaMes(p.comprado_em.slice(0, 10))}</span>
          <button type="button" disabled={ocupado} onClick={() => agir(() => marcarComprado(p.id, false))}>Desfazer</button>
        </div>
      ) : ate && ant ? (
        <section className="caixa-compra" aria-label="Aviso para comprar">
          <span className="furo-lado esq" aria-hidden="true" />
          <span className="furo-lado dir" aria-hidden="true" />
          <span style={{ fontSize: 14, fontWeight: 600 }}>{p.internacional ? 'Comprar as passagens até' : 'Comprar até'}</span>
          <strong>{dataAviso(ate)}{ate.slice(0, 4) !== g.hoje.slice(0, 4) ? ` de ${ate.slice(0, 4)}` : ''}</strong>
          <span style={{ fontSize: 14 }}>{antecedenciaTexto(ant)}{p.internacional ? ' · viagem internacional' : ''} · {faltaTexto(ate, g.hoje)}</span>
          <button type="button" disabled={ocupado} onClick={() => agir(() => marcarComprado(p.id, true))}>Já comprei</button>
        </section>
      ) : p.data && !p.internacional ? (
        <p className="vazio">Coloque o valor em “Editar” para saber até quando comprar.</p>
      ) : null}

      {(valores.length > 0 || extras.length > 0 || p.inclui.length > 0) && (
        <section className="cartao cartao-lista" style={{ marginTop: 14 }}>
          <h2 style={{ margin: 0, fontSize: 17 }}>Valor</h2>
          {valores.map((c, i) => (
            <div key={i} className="linha-valor"><span>{c.nome || 'Valor'}</span>{preco(c.valor, c.por)}</div>
          ))}
          {p.inclui.length > 0 && (
            <div className="chips" style={{ gap: 6, alignItems: 'center' }}>
              <span className="pequeno">Inclui</span>
              {p.inclui.map((t) => <span key={t} className="etiqueta marca">{t}</span>)}
            </div>
          )}
          {extras.length > 0 && (
            <div className="divisor cartao-lista" style={{ gap: 6 }}>
              <span className="pequeno">Não incluso</span>
              {extras.map((c, i) => <div key={i} className="linha-valor"><span>{c.nome || 'Item'}</span>{preco(c.valor, c.por)}</div>)}
            </div>
          )}
          {r.total > 0 && (
            <div className="divisor linha-valor">
              <span className="pequeno">{r.porPessoa ? `${formatBRL(r.porPessoa)} por pessoa × ${r.pessoas}` : `Total para ${r.pessoas} ${r.pessoas === 1 ? 'pessoa' : 'pessoas'}`}</span>
              <strong className="total">{formatBRL(r.total)}</strong>
            </div>
          )}
        </section>
      )}

      {(p.links.length > 0 || p.local) && (
        <section className="cartao" style={{ marginTop: 14, paddingTop: 8, paddingBottom: 8 }}>
          {p.links.map((l, i) => (
            <a key={i} className="link-linha" href={l.url} target="_blank" rel="noopener noreferrer">
              <span className="icone-quadrado" style={{ width: 36, height: 36 }}><Icone nome={l.url.includes('instagram.com') ? 'video' : 'site'} tamanho={18} /></span>
              <span className="linha-texto"><strong>{l.titulo || dominio(l.url)}</strong><span>{dominio(l.url)}</span></span>
              <Icone nome="externo" tamanho={18} />
            </a>
          ))}
          {p.local && (
            <div className="link-linha">
              <span className="icone-quadrado" style={{ width: 36, height: 36 }}><Icone nome="local" tamanho={18} /></span>
              <span className="linha-texto"><strong>{p.local}</strong></span>
              <a className="botao-pequeno" href={linkMaps(p.local)} target="_blank" rel="noopener noreferrer">Abrir no Maps</a>
            </div>
          )}
        </section>
      )}

      <section className="cartao cartao-lista" style={{ marginTop: 14, gap: 12 }}>
        <div className="linha-valor">
          <h2 style={{ margin: 0, fontSize: 17 }}>Época</h2>
          {p.clima && <span className="pequeno">chuva média no mês</span>}
        </div>
        {p.clima ? (
          <div className="regua" role="img" aria-label={`Chuva média por mês${mes ? `; o passeio está marcado em ${MESES[mes - 1]}` : ''}`}>
            {p.clima.map((c, i) => {
              const escolhido = mes === i + 1
              const melhor = p.melhor_meses.includes(i + 1)
              return (
                <span key={i}>
                  <span className={`barra${escolhido ? ' escolhido' : ''}${melhor ? ' melhor' : ''}`} style={{ height: nivelChuva(c.chuva) * 13 }} />
                  <span className={`letra${escolhido ? ' escolhido' : ''}`}>{MESES_CURTOS[i][0].toUpperCase()}</span>
                </span>
              )
            })}
          </div>
        ) : (
          <p className="pequeno" style={{ margin: 0 }}>{p.local ? 'Ainda sem dados de clima deste lugar.' : 'Coloque o local em “Editar” para ver a chuva de cada mês.'}</p>
        )}
        {p.clima && mes && <p className="nota-clima">{textoClima(p.clima, mes)}</p>}
        {!p.clima && p.local && (
          <button type="button" className="botao-mais" style={{ alignSelf: 'flex-start' }} disabled={ocupado} onClick={verClima}>Ver o clima de {p.local.split(',')[0]}</button>
        )}
        {p.melhor_meses.length > 0 && (foraDaEpoca(p) ? (
          <div className="faixa-epoca" role="status">
            <span><strong>{mes ? `${MESES[mes - 1].charAt(0).toUpperCase()}${MESES[mes - 1].slice(1)} está fora da melhor época.` : ''}</strong> Melhor ir em {mesesPorExtenso(p.melhor_meses)}.</span>
            {sugestao && (
              <button type="button" disabled={ocupado} onClick={() => agir(() => mudarData(p.id, sugestao, p.data_fim && p.data ? addDays(sugestao, diffDays(p.data, p.data_fim)) : null))}>
                Mudar para {MESES[Number(sugestao.slice(5, 7)) - 1]}
              </button>
            )}
          </div>
        ) : (
          <p className="pequeno" style={{ margin: 0 }}>Melhor época: {mesesPorExtenso(p.melhor_meses)}.</p>
        ))}
      </section>

      {p.anotacao && (
        <section className="cartao" style={{ marginTop: 14 }}>
          <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>Anotação</h2>
          <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{p.anotacao}</p>
        </section>
      )}

      {evento && (
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <a className="botao" href={linkAgenda(evento)} target="_blank" rel="noopener noreferrer"><Icone nome="agenda" />Adicionar passeio à agenda</a>
          {ate && !p.comprado_em && (
            <a className="botao leve" href={linkAgenda(eventoCompra(p, ate))} target="_blank" rel="noopener noreferrer"><Icone nome="agenda" />Adicionar lembrete de compra ({diaMes(ate)})</a>
          )}
          <p className="pequeno" style={{ textAlign: 'center', margin: 0 }}>Abre o Google Agenda com o evento pronto. Confira se a notificação está ligada antes de salvar.</p>
        </div>
      )}
    </main>
  )
}
