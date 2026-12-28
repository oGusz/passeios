import { textoCampoData } from '../domain/labels'
import Icone from './Icone'

/**
 * Campo de data que nunca aparece em branco: mostra a data por extenso (ou a dica)
 * e deixa o seletor do celular por cima, invisível, para abrir com um toque.
 * No iPhone, o campo de data vazio encolhe e não mostra nada (bug do Safari).
 */
export default function CampoData({ valor, onMudar, rotulo, dica = 'Escolher o dia', min }: {
  valor: string; onMudar: (iso: string) => void; rotulo: string; dica?: string; min?: string
}) {
  const { texto, vazio } = textoCampoData(valor, dica)
  return (
    <div className={`campo-data${vazio ? ' campo-data-vazio' : ''}`}>
      <span className="campo-data-texto" aria-hidden="true">
        <Icone nome="calendario" tamanho={20} espessura={2} />
        {texto}
      </span>
      <input
        type="date"
        aria-label={rotulo}
        value={valor}
        min={min}
        onChange={(e) => onMudar(e.target.value)}
        onClick={(e) => { try { e.currentTarget.showPicker?.() } catch { /* o navegador abre do jeito dele */ } }}
      />
    </div>
  )
}
