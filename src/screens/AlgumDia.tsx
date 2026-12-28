import type { EstadoGrupo } from '../data/useGrupo'
import { algumDia } from '../domain/lista'
import { mesesCurtos } from '../domain/epoca'
import { tipoNome } from '../domain/labels'
import Icone from '../components/Icone'

export default function AlgumDia({ g, onAbrir, onNovo }: { g: EstadoGrupo; onAbrir: (id: string) => void; onNovo: () => void }) {
  const lugares = algumDia(g.passeios)
  return (
    <main className="app">
      <header className="topo">
        <h1 className="titulo">Algum dia</h1>
      </header>
      <p className="sub">Lugares que vocês salvaram e ainda não têm data. Escolham quando decidirem.</p>
      {lugares.length === 0 && <p className="vazio">Nada aqui ainda. Viu um lugar no Instagram? Salve com “Salvar lugar” e escolha a data depois.</p>}
      <ul className="lista" style={{ marginTop: 16 }}>
        {lugares.map((p) => (
          <li key={p.id} className="cartao cartao-lista" style={{ padding: '14px 16px', gap: 8 }}>
            <button type="button" onClick={() => onAbrir(p.id)} style={{ border: 0, background: 'none', padding: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span className="tipo">{tipoNome(p.tipo)}</span>
              <strong style={{ fontSize: 18 }}>{p.nome}</strong>
            </button>
            <div className="chips" style={{ alignItems: 'center' }}>
              {p.links.slice(0, 2).map((l, i) => (
                <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="etiqueta" style={{ border: '1px solid var(--linha)', minHeight: 32, padding: '0 10px' }}>
                  <Icone nome="link" tamanho={15} />{l.titulo || (l.url.includes('instagram.com') ? 'Vídeo do Instagram' : 'Site')}
                </a>
              ))}
              {p.melhor_meses.length > 0 && <span className="etiqueta marca">melhor em {mesesCurtos(p.melhor_meses)}</span>}
              <button type="button" className="botao-pequeno" style={{ marginLeft: 'auto' }} onClick={() => onAbrir(p.id)}>
                <Icone nome="calendario" tamanho={17} />Ver e escolher data
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="fab" onClick={onNovo}><Icone nome="mais" tamanho={22} espessura={2.4} />Salvar lugar</button>
    </main>
  )
}
