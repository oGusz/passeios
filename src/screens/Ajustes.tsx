import { useState } from 'react'
import type { EstadoGrupo } from '../data/useGrupo'
import { friendlyError, mudarMeuNome, renomearLista, sairDoGrupo, salvarRegras } from '../data/api'
import { supabase } from '../lib/supabase'
import { readThemePref, saveThemePref, type ThemePref } from '../lib/theme'
import { saveCoresEstacao } from '../lib/estacaoTema'
import { antecedenciaTexto, REGRAS_PADRAO } from '../domain/aviso'
import { formatBRL } from '../domain/money'
import type { Antecedencia, Regras } from '../domain/types'

const OPCOES: { rotulo: string; a: Antecedencia }[] = [
  { rotulo: '3 dias', a: { dias: 3, meses: 0 } },
  { rotulo: '1 semana', a: { dias: 7, meses: 0 } },
  { rotulo: '2 semanas', a: { dias: 14, meses: 0 } },
  { rotulo: '1 mês', a: { dias: 0, meses: 1 } },
  { rotulo: '2 meses', a: { dias: 0, meses: 2 } },
  { rotulo: '3 meses', a: { dias: 0, meses: 3 } },
  { rotulo: '6 meses', a: { dias: 0, meses: 6 } },
  { rotulo: '10 meses', a: { dias: 0, meses: 10 } },
  { rotulo: '1 ano', a: { dias: 0, meses: 12 } },
]
const chave = (a: Antecedencia) => `${a.dias}-${a.meses}`

function SeletorAntecedencia({ rotulo, valor, onMudar }: { rotulo: string; valor: Antecedencia; onMudar: (a: Antecedencia) => void }) {
  const lista = OPCOES.some((o) => chave(o.a) === chave(valor)) ? OPCOES : [...OPCOES, { rotulo: antecedenciaTexto(valor).replace(' antes', ''), a: valor }]
  return (
    <label className="linha-ajuste" style={{ justifyContent: 'space-between' }}>
      <span>{rotulo}</span>
      <select className="entrada" style={{ width: 'auto', minHeight: 44, fontWeight: 700 }} value={chave(valor)}
        onChange={(e) => onMudar(lista.find((o) => chave(o.a) === e.target.value)!.a)}>
        {lista.map((o) => <option key={chave(o.a)} value={chave(o.a)}>{o.rotulo} antes</option>)}
      </select>
    </label>
  )
}

export default function Ajustes({ g, cores, onCores }: { g: EstadoGrupo; cores: boolean; onCores: (v: boolean) => void }) {
  const [tema, setTema] = useState<ThemePref>(readThemePref)
  const [erro, setErro] = useState('')
  const [nome, setNome] = useState(g.eu?.nome ?? '')
  const [nomeLista, setNomeLista] = useState(g.grupo?.nome ?? '')
  const [confirmarSair, setConfirmarSair] = useState(false)
  const regras = g.regras
  const codigo = g.grupo!.codigo
  const link = `${window.location.origin}/?convite=${codigo}`
  const mensagem = `Vamos guardar nossos passeios juntos? Entra na lista "${g.grupo!.nome}" pelo link: ${link} (código ${codigo})`

  async function guardar(r: Regras) {
    setErro('')
    try {
      await salvarRegras(g.grupo!.id, r)
      await g.reload()
    } catch (e) {
      setErro(friendlyError(e))
    }
  }

  const mudarFaixa = (i: number, a: Antecedencia) =>
    guardar({ ...regras, faixas: regras.faixas.map((f, j) => (j === i ? { ...f, ...a } : f)) })

  async function salvarNome() {
    if (!g.eu || !nome.trim() || nome.trim() === g.eu.nome) return
    try {
      await mudarMeuNome(g.eu.id, nome.trim())
      await g.reload()
    } catch (e) {
      setErro(friendlyError(e))
    }
  }

  async function salvarNomeLista() {
    if (!g.grupo || !nomeLista.trim() || nomeLista.trim() === g.grupo.nome) return setNomeLista(g.grupo?.nome ?? '')
    try {
      await renomearLista(g.grupo.id, nomeLista.trim())
      await g.reload()
    } catch (e) {
      setErro(friendlyError(e))
    }
  }

  async function sair() {
    if (!confirmarSair) return setConfirmarSair(true)
    try {
      await sairDoGrupo(g.grupo!.id)
      await g.reload()
    } catch (e) {
      setErro(friendlyError(e))
    }
  }

  const faixaRotulo = (i: number) => {
    const f = regras.faixas[i]
    const anterior = regras.faixas[i - 1]?.limite
    if (f.limite === null) return anterior ? `Acima de ${formatBRL(anterior)}` : 'Qualquer valor'
    return `Até ${formatBRL(f.limite)}`
  }

  return (
    <main className="app">
      <header className="topo"><h1 className="titulo">Ajustes</h1></header>
      {erro && <p className="erro" role="alert">{erro}</p>}

      <label className="campo" style={{ marginTop: 8 }}>
        <span>Nome da lista</span>
        <input className="entrada" value={nomeLista} maxLength={60} onChange={(e) => setNomeLista(e.target.value)} onBlur={salvarNomeLista} />
      </label>

      <h2 className="secao">Quem usa</h2>
      <section className="cartao" style={{ padding: '4px 16px' }}>
        {g.membros.map((m) => (
          <div key={m.id} className="linha-ajuste">
            <span className="avatar" aria-hidden="true">{m.nome.charAt(0).toUpperCase()}</span>
            <span style={{ flex: 1 }}><strong>{m.nome}</strong>{m.id === g.eu?.id && <span className="pequeno"> (você)</span>}</span>
          </div>
        ))}
        <div className="linha-ajuste" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8, padding: '12px 0' }}>
          <span className="pequeno">Código para convidar</span>
          <span className="codigo">{codigo}</span>
          <a className="botao leve" href={`https://wa.me/?text=${encodeURIComponent(mensagem)}`} target="_blank" rel="noopener noreferrer">Convidar pelo WhatsApp</a>
        </div>
      </section>
      <label className="campo" style={{ marginTop: 12 }}>
        <span>Seu nome nesta lista</span>
        <input className="entrada" value={nome} maxLength={40} onChange={(e) => setNome(e.target.value)} onBlur={salvarNome} />
      </label>

      <h2 className="secao">Avisos para comprar</h2>
      <section className="cartao" style={{ padding: '4px 16px' }}>
        <div className="linha-ajuste">
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '10px 0' }}>
            <strong>Google Agenda</strong>
            <span className="pequeno">Em cada passeio, toque em “Adicionar lembrete de compra”. Antes de salvar no Google Agenda, confira se a notificação está ligada.</span>
          </span>
        </div>
        {[['Notificação do app', 'Em breve'], ['E-mail', 'Em breve'], ['WhatsApp', 'Em breve: cada mensagem tem custo']].map(([t, s]) => (
          <div key={t} className="linha-ajuste">
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}><strong>{t}</strong><span className="pequeno">{s}</span></span>
            <button type="button" role="switch" aria-checked={false} aria-label={t} className="interruptor" disabled />
          </div>
        ))}
      </section>

      <h2 className="secao">Quanto tempo antes</h2>
      <p className="pequeno" style={{ margin: '-4px 0 8px' }}>Conta pelo total do passeio.</p>
      <section className="cartao" style={{ padding: '0 16px' }}>
        {regras.faixas.map((f, i) => (
          <SeletorAntecedencia key={i} rotulo={faixaRotulo(i)} valor={f} onMudar={(a) => mudarFaixa(i, a)} />
        ))}
        <SeletorAntecedencia rotulo="Viagem internacional" valor={regras.internacional} onMudar={(a) => guardar({ ...regras, internacional: a })} />
      </section>
      {JSON.stringify(regras) !== JSON.stringify(REGRAS_PADRAO) && (
        <button type="button" className="botao contorno" style={{ marginTop: 10 }} onClick={() => guardar(REGRAS_PADRAO)}>Voltar ao padrão</button>
      )}

      <h2 className="secao">Aparência</h2>
      <section className="cartao" style={{ padding: '4px 16px' }}>
        <div className="linha-ajuste">
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, padding: '10px 0' }}>
            <strong>Cores da estação</strong>
            <span className="pequeno">Verão laranja, outono vinho, inverno roxo-ipê e primavera rosa</span>
            <span className="bolinhas" aria-hidden="true">
              <span style={{ background: '#B93C0B' }} /><span style={{ background: '#8E2B40' }} /><span style={{ background: '#6A3FA0' }} /><span style={{ background: '#B4236E' }} />
            </span>
          </span>
          <button type="button" role="switch" aria-checked={cores} aria-label="Cores da estação" className="interruptor"
            onClick={() => { saveCoresEstacao(!cores); onCores(!cores) }} />
        </div>
      </section>
      <div className="segmentos" role="group" aria-label="Tema" style={{ marginTop: 10 }}>
        {([['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']] as const).map(([id, rotulo]) => (
          <button key={id} type="button" aria-pressed={tema === id} onClick={() => { saveThemePref(id); setTema(id) }}>{rotulo}</button>
        ))}
      </div>

      <h2 className="secao">Conta</h2>
      <div className="cartao-lista">
        <button type="button" className="botao contorno" onClick={() => void supabase.auth.signOut()}>Sair da conta</button>
        <button type="button" className="botao perigo" onClick={sair}>{confirmarSair ? 'Toque de novo para sair da lista' : 'Sair desta lista'}</button>
        {confirmarSair && <p className="pequeno" style={{ margin: 0 }}>Os passeios continuam com quem ficar na lista.</p>}
      </div>
    </main>
  )
}
