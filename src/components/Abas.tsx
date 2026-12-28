import Icone from './Icone'

export type Aba = 'proximos' | 'algum' | 'ajustes'

export default function Abas({ aba, onTrocar }: { aba: Aba; onTrocar: (a: Aba) => void }) {
  const itens: { id: Aba; nome: string; icone: 'canhoto' | 'marcador' | 'ajustes' }[] = [
    { id: 'proximos', nome: 'Próximos', icone: 'canhoto' },
    { id: 'algum', nome: 'Algum dia', icone: 'marcador' },
    { id: 'ajustes', nome: 'Ajustes', icone: 'ajustes' },
  ]
  return (
    <nav className="abas" aria-label="Seções">
      <div>
        {itens.map((i) => (
          <button key={i.id} type="button" aria-current={aba === i.id ? 'page' : undefined} onClick={() => onTrocar(i.id)}>
            <Icone nome={i.icone} tamanho={24} />
            {i.nome}
          </button>
        ))}
      </div>
    </nav>
  )
}
