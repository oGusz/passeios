import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import { readCoresEstacao, applyEstacao } from '../lib/estacaoTema'
import { criarNavegacao } from '../lib/navegacao'
import { comTransicao } from '../lib/transicao'
import { veioDoGesto } from '../lib/gesto'
import Abas, { type Aba } from '../components/Abas'
import SeletorLista from '../components/SeletorLista'
import Proximos from './Proximos'
import AlgumDia from './AlgumDia'
import Ajustes from './Ajustes'
import Detalhe from './Detalhe'
import Formulario from './Formulario'
import Comecar from './Comecar'
import { passeioParaEditar } from '../domain/listas'

type Sobre =
  | { tipo: 'detalhe'; id: string }
  | { tipo: 'form'; id?: string }
  | { tipo: 'listas' }
  | { tipo: 'nova' }
  | { tipo: 'entrar'; codigo?: string }
  | null

export default function Principal({ g }: { g: EstadoGrupo }) {
  const [aba, setAba] = useState<Aba>('proximos')
  const [sobre, setSobre] = useState<Sobre>(null)
  const atual = useRef<Sobre>(null)
  const [cores, setCores] = useState(readCoresEstacao)
  const [estacao, setEstacao] = useState(() => applyEstacao(readCoresEstacao(), g.hoje))
  const nav = useMemo(() => criarNavegacao<Exclude<Sobre, null>>(window.history, (t, d) => {
    // A folha de listas tem animação própria; as outras telas deslizam.
    const folha = t?.tipo === 'listas' || atual.current?.tipo === 'listas'
    atual.current = t
    const mudar = () => { setSobre(t); if (!folha) window.scrollTo(0, 0) }
    if (folha || d === 'instantanea') mudar()
    else comTransicao(d, mudar)
  }), [])

  useEffect(() => setEstacao(applyEstacao(cores, g.hoje)), [cores, g.hoje])

  // O botão "voltar" do celular fecha só a tela de cima. Quando a volta vem do gesto de
  // arrastar pela borda, o navegador já animou: o app só troca a tela, sem animar de novo.
  useEffect(() => {
    let toqueNaBorda: number | null = null
    const onToque = (e: TouchEvent) => {
      const x = e.touches[0]?.clientX ?? -1
      if (x >= 0 && (x < 30 || x > window.innerWidth - 30)) toqueNaBorda = performance.now()
    }
    const onPop = (e: PopStateEvent) => {
      const gesto = veioDoGesto({
        uaAnimou: (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition,
        pedidoPeloApp: nav.pediuVoltar(),
        toqueNaBorda,
        agora: performance.now(),
      })
      toqueNaBorda = null
      nav.aoVoltar(e.state, !gesto)
    }
    window.addEventListener('touchstart', onToque, { passive: true })
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('touchstart', onToque)
      window.removeEventListener('popstate', onPop)
    }
  }, [nav])

  // Link de convite com o app já em uso: abre "Entrar numa lista" com o código.
  useEffect(() => {
    const codigo = new URLSearchParams(window.location.search).get('convite')
    if (!codigo) return
    window.history.replaceState(window.history.state, '', window.location.pathname)
    nav.abrir({ tipo: 'entrar', codigo: codigo.toUpperCase() })
  }, [nav])

  const fechar = useCallback(() => nav.voltar(), [nav])
  const abrirLista = (grupoId: string) => { g.trocarLista(grupoId); setAba('proximos') }

  if (sobre?.tipo === 'nova' || sobre?.tipo === 'entrar') {
    return (
      <Comecar
        nomeSugerido={g.eu?.nome ?? ''}
        modoInicial={sobre.tipo === 'nova' ? 'criar' : 'entrar'}
        codigoInicial={sobre.tipo === 'entrar' ? sobre.codigo ?? '' : ''}
        onCancelar={fechar}
        onPronto={async (gid) => { abrirLista(gid); await g.reload(); nav.voltar() }}
      />
    )
  }
  if (sobre?.tipo === 'form') {
    // Procura em todas as listas; se o passeio foi apagado enquanto o formulário estava aberto, não vira um novo.
    const alvo = passeioParaEditar(sobre.id, g.todosPasseios)
    if (alvo.estado === 'sumiu') {
      return (
        <main className="app sem-abas">
          <div className="topo"><h1 className="titulo">Passeio apagado</h1></div>
          <p className="sub">Alguém da lista apagou este passeio enquanto você editava. Nada foi salvo.</p>
          <button type="button" className="botao" style={{ marginTop: 24 }} onClick={() => nav.voltar(2)}>Voltar para a lista</button>
        </main>
      )
    }
    const p = alvo.estado === 'editar' ? alvo.passeio : null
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
      {aba === 'proximos' && (
        <Proximos g={g} estacao={estacao} onAbrir={(id) => nav.abrir({ tipo: 'detalhe', id })} onNovo={() => nav.abrir({ tipo: 'form' })}
          onAlgumDia={() => setAba('algum')} onListas={() => nav.abrir({ tipo: 'listas' })} />
      )}
      {aba === 'algum' && <AlgumDia g={g} onAbrir={(id) => nav.abrir({ tipo: 'detalhe', id })} onNovo={() => nav.abrir({ tipo: 'form' })} />}
      {aba === 'ajustes' && <Ajustes key={g.grupo?.id} g={g} cores={cores} onCores={setCores} />}
      <Abas aba={aba} onTrocar={(a) => { if (a !== aba) comTransicao('aba', () => { setAba(a); window.scrollTo(0, 0) }) }} />
      {sobre?.tipo === 'listas' && (
        <SeletorLista g={g} onFechar={fechar}
          onEscolher={(id) => { abrirLista(id); nav.voltar() }}
          onNova={() => nav.trocar({ tipo: 'nova' })}
          onEntrar={() => nav.trocar({ tipo: 'entrar' })} />
      )}
    </>
  )
}
