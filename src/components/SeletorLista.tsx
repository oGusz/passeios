import { useEffect, useRef } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import Icone from './Icone'

/** Folha que sobe de baixo: trocar de lista, criar uma nova ou entrar com código. */
export default function SeletorLista({ g, onEscolher, onNova, onEntrar, onFechar }: {
  g: EstadoGrupo; onEscolher: (grupoId: string) => void; onNova: () => void; onEntrar: () => void; onFechar: () => void
}) {
  const aberta = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    aberta.current?.focus()
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar() }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onFechar])

  const quantos = (id: string) => {
    const n = g.todosPasseios.filter((p) => p.grupo_id === id).length
    return n === 0 ? 'Nenhum passeio ainda' : n === 1 ? '1 passeio' : `${n} passeios`
  }

  return (
    <div className="folha-fundo" onClick={onFechar}>
      <section className="folha" role="dialog" aria-modal="true" aria-labelledby="folha-titulo" onClick={(e) => e.stopPropagation()}>
        <span className="folha-alca" aria-hidden="true" />
        <h2 id="folha-titulo">Suas listas</h2>
        <ul className="lista">
          {g.listas.map((l) => {
            const atual = l.id === g.grupo?.id
            return (
              <li key={l.id}>
                <button ref={atual ? aberta : undefined} type="button" className="opcao-lista" aria-current={atual} onClick={() => onEscolher(l.id)}>
                  <span className="linha-texto"><strong>{l.nome}</strong><span className="pequeno">{quantos(l.id)}</span></span>
                  {atual && <Icone nome="ok" tamanho={22} espessura={2.6} />}
                </button>
              </li>
            )
          })}
        </ul>
        <div className="grade-mais">
          <button type="button" className="botao-mais" onClick={onNova}><Icone nome="mais" tamanho={18} espessura={2.4} />Nova lista</button>
          <button type="button" className="botao-mais" onClick={onEntrar}><Icone nome="link" tamanho={18} espessura={2.2} />Entrar com código</button>
        </div>
      </section>
    </div>
  )
}
