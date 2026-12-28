import { useState, type FormEvent } from 'react'
import { criarGrupo, entrarNoGrupo, friendlyError } from '../data/api'

export default function Comecar({ nomeSugerido, onPronto }: { nomeSugerido: string; onPronto: () => Promise<void> }) {
  const convite = new URLSearchParams(window.location.search).get('convite') ?? ''
  const [modo, setModo] = useState<'criar' | 'entrar'>(convite ? 'entrar' : 'criar')
  const [seuNome, setSeuNome] = useState(nomeSugerido)
  const [nomeGrupo, setNomeGrupo] = useState('Nossos passeios')
  const [codigo, setCodigo] = useState(convite.toUpperCase())
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!seuNome.trim()) return setErro('Diga como quer ser chamado.')
    setOcupado(true)
    setErro('')
    try {
      if (modo === 'criar') await criarGrupo(nomeGrupo.trim() || 'Nossos passeios', seuNome.trim())
      else await entrarNoGrupo(codigo, seuNome.trim())
      if (convite) window.history.replaceState(null, '', window.location.pathname)
      await onPronto()
    } catch (err) {
      setErro(friendlyError(err))
      setOcupado(false)
    }
  }

  return (
    <main className="app sem-abas">
      <div className="topo"><h1 className="titulo">Vamos começar</h1></div>
      <p className="sub">Crie a lista de vocês ou entre na lista de quem te convidou.</p>
      <div className="segmentos" role="group" aria-label="Como começar" style={{ marginTop: 20 }}>
        <button type="button" aria-pressed={modo === 'criar'} onClick={() => setModo('criar')}>Criar lista</button>
        <button type="button" aria-pressed={modo === 'entrar'} onClick={() => setModo('entrar')}>Tenho um código</button>
      </div>
      <form className="form" onSubmit={enviar}>
        <label className="campo">
          <span>Seu nome</span>
          <input className="entrada" value={seuNome} maxLength={40} autoComplete="given-name" onChange={(e) => setSeuNome(e.target.value)} />
        </label>
        {modo === 'criar' ? (
          <label className="campo">
            <span>Nome da lista</span>
            <input className="entrada" value={nomeGrupo} maxLength={60} onChange={(e) => setNomeGrupo(e.target.value)} />
          </label>
        ) : (
          <label className="campo">
            <span>Código de convite</span>
            <input className="entrada" value={codigo} maxLength={6} autoCapitalize="characters" required
              style={{ letterSpacing: 4, fontWeight: 800 }} onChange={(e) => setCodigo(e.target.value.toUpperCase())} />
          </label>
        )}
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="botao" disabled={ocupado}>{modo === 'criar' ? 'Criar lista' : 'Entrar na lista'}</button>
      </form>
    </main>
  )
}
