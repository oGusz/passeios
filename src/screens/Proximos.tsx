import { useEffect, useState } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import { comprarLogo, faltaTexto } from '../domain/aviso'
import { ESTACOES, type Estacao } from '../domain/estacao'
import { algumDia, proximosPorMes } from '../domain/lista'
import { dataCurta } from '../domain/labels'
import { formatBRL, resumoValor } from '../domain/money'
import Canhoto from '../components/Canhoto'
import Icone from '../components/Icone'
import { comTransicao } from '../lib/transicao'
import Calendario from './Calendario'

const VISAO = 'passeios-visao'
function lerVisao(): 'lista' | 'calendario' {
  try { return localStorage.getItem(VISAO) === 'calendario' ? 'calendario' : 'lista' } catch { return 'lista' }
}

// "Comprar logo" chama atenção só na primeira vez que aparece desde que o app abriu.
let comprarJaChamou = false

export default function Proximos({ g, estacao, onAbrir, onNovo, onAlgumDia, onListas }: {
  g: EstadoGrupo; estacao: Estacao; onAbrir: (id: string) => void; onNovo: () => void; onAlgumDia: () => void; onListas: () => void
}) {
  const [visao, setVisao] = useState(lerVisao)
  const trocar = (v: 'lista' | 'calendario') => {
    if (v !== visao) comTransicao('troca', () => setVisao(v))
    try { localStorage.setItem(VISAO, v) } catch { /* sem armazenamento */ }
  }
  // "Comprar logo" junta todas as listas da pessoa, cada uma com a sua antecedência.
  const comprar = comprarLogo(g.todosPasseios, g.hoje, (p) => g.regrasDe(p.grupo_id))
  const nomeLista = (id: string) => g.listas.find((l) => l.id === id)?.nome ?? ''
  const [chamar] = useState(() => !comprarJaChamou)
  useEffect(() => { if (comprar.length) comprarJaChamou = true }, [comprar.length])
  const meses = proximosPorMes(g.passeios, g.hoje)
  const semData = algumDia(g.passeios).length

  return (
    <main className="app">
      <header className="topo">
        <button type="button" className="seletor-lista" onClick={onListas} aria-label={`Lista aberta: ${g.grupo?.nome ?? ''}. Trocar de lista`}>
          <span>{g.grupo?.nome}</span><Icone nome="seguir" tamanho={16} espessura={2.6} />
        </button>
        <div className="topo-linha">
          <h1 className="titulo">Próximos</h1>
          <span className="selo"><Icone nome={estacao} tamanho={16} />{ESTACOES[estacao].nome}</span>
        </div>
        <div className="segmentos" role="group" aria-label="Ver como">
          <button type="button" aria-pressed={visao === 'lista'} onClick={() => trocar('lista')}><Icone nome="lista" tamanho={18} />Lista</button>
          <button type="button" aria-pressed={visao === 'calendario'} onClick={() => trocar('calendario')}><Icone nome="calendario" tamanho={18} />Calendário</button>
        </div>
      </header>

      {visao === 'calendario' ? (
        <Calendario g={g} onAbrir={onAbrir} />
      ) : (
        <>
          {comprar.length > 0 && (
            <section className={chamar ? 'chama' : undefined}>
              <h2 className="secao">Comprar logo</h2>
              <ul className="lista">
                {comprar.map(({ passeio, ate, vencido }) => (
                  <li key={passeio.id}>
                    <button type="button" className="linha-compra" onClick={() => {
                      // Um passeio de outra lista abre aquela lista.
                      if (passeio.grupo_id !== g.grupo?.id) g.trocarLista(passeio.grupo_id)
                      onAbrir(passeio.id)
                    }}>
                      <span className={vencido ? 'icone-quadrado aviso' : 'icone-quadrado'}><Icone nome="canhoto" tamanho={22} /></span>
                      <span className="linha-texto">
                        <strong>{passeio.nome}</strong>
                        {passeio.grupo_id !== g.grupo?.id && <span className="nome-lista">{nomeLista(passeio.grupo_id)}</span>}
                        <span className={vencido ? 'vencido' : 'pequeno'}>
                          Comprar até {dataCurta(ate)} · {faltaTexto(ate, g.hoje)}
                        </span>
                      </span>
                      {resumoValor(passeio).total > 0 && <strong style={{ whiteSpace: 'nowrap' }}>{formatBRL(resumoValor(passeio).total)}</strong>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {meses.length === 0 && (
            <p className="vazio">Nenhum passeio com data ainda. Toque em “Novo passeio” para marcar o primeiro.</p>
          )}
          {meses.map((m) => (
            <section key={m.mes}>
              <h2 className="mes">{m.titulo}</h2>
              <ul className="lista">
                {m.itens.map((p) => <li key={p.id}><Canhoto p={p} onAbrir={() => onAbrir(p.id)} /></li>)}
              </ul>
            </section>
          ))}

          <button type="button" className="algum-dia" onClick={onAlgumDia}>
            <Icone nome="marcador" tamanho={22} />
            <span style={{ flex: 1 }}><strong>Algum dia</strong> · {semData === 1 ? '1 lugar sem data' : `${semData} lugares sem data`}</span>
            <Icone nome="seguir" />
          </button>
        </>
      )}

      <button type="button" className="fab" onClick={onNovo}><Icone nome="mais" tamanho={22} espessura={2.4} />Novo passeio</button>
    </main>
  )
}
