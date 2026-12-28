import { useCallback, useEffect, useMemo, useState } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import { readCoresEstacao, applyEstacao } from '../lib/estacaoTema'
import { criarNavegacao } from '../lib/navegacao'
import { comTransicao } from '../lib/transicao'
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
  const nav = useMemo(() => criarNavegacao<Exclude<Sobre, null>>(window.history, (t, d) =>
    comTransicao(d, () => { setSobre(t); window.scrollTo(0, 0) })), [])

  useEffect(() => setEstacao(applyEstacao(cores, g.hoje)), [cores, g.hoje])

  // O botão "voltar" do celular fecha só a tela de cima.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => nav.aoVoltar(e.state)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [nav])

  const fechar = useCallback(() => nav.voltar(), [nav])

  if (sobre?.tipo === 'form') {
    const p = sobre.id ? g.passeios.find((x) => x.id === sobre.id) ?? null : null
    // Cancelar ou salvar na edição volta para o passeio; apagar volta para a lista.
    const salvo = p ? () => nav.voltar() : (id: string) => nav.trocar({ tipo: 'detalhe', id })
    return <Formulario g={g} passeio={p} onFechar={fechar} onApagado={() => nav.voltar(2)} onSalvo={salvo} />
  }
  if (sobre?.tipo === 'detalhe') {
    const p = g.passeios.find((x) => x.id === sobre.id)
    if (p) return <Detalhe g={g} p={p} onFechar={fechar} onEditar={() => nav.abrir({ tipo: 'form', id: p.id })} />
  }

  return (
    <>
      {aba === 'proximos' && <Proximos g={g} estacao={estacao} onAbrir={(id) => nav.abrir({ tipo: 'detalhe', id })} onNovo={() => nav.abrir({ tipo: 'form' })} onAlgumDia={() => setAba('algum')} />}
      {aba === 'algum' && <AlgumDia g={g} onAbrir={(id) => nav.abrir({ tipo: 'detalhe', id })} onNovo={() => nav.abrir({ tipo: 'form' })} />}
      {aba === 'ajustes' && <Ajustes g={g} cores={cores} onCores={setCores} />}
      <Abas aba={aba} onTrocar={(a) => { if (a !== aba) comTransicao('aba', () => { setAba(a); window.scrollTo(0, 0) }) }} />
    </>
  )
}
