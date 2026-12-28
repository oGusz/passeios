import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { useGrupo } from './data/useGrupo'
import Login from './screens/Login'
import Comecar from './screens/Comecar'
import Principal from './screens/Principal'

function Carregando() {
  return <main className="carregando" aria-busy="true">Carregando…</main>
}

function SemConexao({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="app sem-abas">
      <div className="topo"><h1 className="titulo">Sem conexão</h1></div>
      <p className="sub">Não deu para carregar os passeios. Confira a internet e tente de novo.</p>
      <button className="botao" style={{ marginTop: 24 }} onClick={onRetry}>Tentar de novo</button>
    </main>
  )
}

function Grupo({ userId, nomeSugerido }: { userId: string; nomeSugerido: string }) {
  const g = useGrupo(userId)
  if (g.loading) return <Carregando />
  if (g.error && !g.grupo) return <SemConexao onRetry={() => void g.reload()} />
  if (!g.eu || !g.grupo) {
    const convite = new URLSearchParams(window.location.search).get('convite') ?? ''
    return <Comecar nomeSugerido={nomeSugerido} codigoInicial={convite} onPronto={async (gid) => { g.trocarLista(gid); await g.reload() }} />
  }
  return <Principal g={g} />
}

export default function App() {
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSessao(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSessao(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (sessao === undefined) return <Carregando />
  if (!sessao) return <Login />
  const meta = sessao.user.user_metadata as Record<string, unknown> | undefined
  const nome = String(meta?.full_name ?? meta?.name ?? '').trim().split(/\s+/)[0] ?? ''
  return <Grupo key={sessao.user.id} userId={sessao.user.id} nomeSugerido={nome} />
}
