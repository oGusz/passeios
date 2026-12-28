import { useCallback, useEffect, useRef, useState } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import { readCoresEstacao, applyEstacao } from '../lib/estacaoTema'
import Abas, { type Aba } from '../components/Abas'
import Proximos from './Proximos'
import AlgumDia from './AlgumDia'
import Ajustes from './Ajustes'
import Detalhe from './Detalhe'
import Formulario from './Formulario'

type Sobre = { tipo: 'detalhe'; id: string } | { tipo: 'form'; id?: string } | null

export default function Principal({ g }: { g: EstadoGrupo }) {
  const [aba, setAba] = useState<Aba>('proximos')
  const [sobre, setSobre] = useState<Sobre>(null)
  const [cores, setCores] = useState(readCoresEstacao)
  const [estacao, setEstacao] = useState(() => applyEstacao(readCoresEstacao(), g.hoje))
  const empilhado = useRef(0)

  useEffect(() => setEstacao(applyEstacao(cores, g.hoje)), [cores, g.hoje])

  // O botão "voltar" do celular fecha a tela de cima.
  useEffect(() => {
    const onPop = () => {
      if (empilhado.current > 0) {
        empilhado.current -= 1
        setSobre(null)
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const abrir = useCallback((s: Exclude<Sobre, null>) => {
    if (!sobreAberto()) {
      window.history.pushState({ passeios: true }, '')
      empilhado.current += 1
    }
    setSobre(s)
    window.scrollTo(0, 0)
  }, [])
  function sobreAberto() { return empilhado.current > 0 }
  const fechar = useCallback(() => {
    if (empilhado.current > 0) window.history.back()
    else setSobre(null)
  }, [])

  if (sobre?.tipo === 'form') {
    const p = sobre.id ? g.passeios.find((x) => x.id === sobre.id) ?? null : null
    // Cancelar na edição volta para o passeio; num passeio novo, volta para onde estava.
    const cancelar = p ? () => setSobre({ tipo: 'detalhe', id: p.id }) : fechar
    return <Formulario g={g} passeio={p} onFechar={cancelar} onApagado={fechar} onSalvo={(id) => setSobre({ tipo: 'detalhe', id })} />
  }
  if (sobre?.tipo === 'detalhe') {
    const p = g.passeios.find((x) => x.id === sobre.id)
    if (p) return <Detalhe g={g} p={p} onFechar={fechar} onEditar={() => setSobre({ tipo: 'form', id: p.id })} />
  }

  return (
    <>
      {aba === 'proximos' && <Proximos g={g} estacao={estacao} onAbrir={(id) => abrir({ tipo: 'detalhe', id })} onNovo={() => abrir({ tipo: 'form' })} onAlgumDia={() => setAba('algum')} />}
      {aba === 'algum' && <AlgumDia g={g} onAbrir={(id) => abrir({ tipo: 'detalhe', id })} onNovo={() => abrir({ tipo: 'form' })} />}
      {aba === 'ajustes' && <Ajustes g={g} cores={cores} onCores={setCores} />}
      <Abas aba={aba} onTrocar={(a) => { setAba(a); window.scrollTo(0, 0) }} />
    </>
  )
}
