import { useState, type FormEvent } from 'react'
import { criarGrupo, entrarNoGrupo, friendlyError } from '../data/api'

/**
 * Criar uma lista ou entrar com código. Na primeira vez é a tela "Vamos começar";
 * com o app em uso, abre por cima (com Cancelar) a partir do seletor de listas ou de um convite.
 */
export default function Comecar({ nomeSugerido, onPronto, modoInicial, codigoInicial = '', onCancelar }: {
  nomeSugerido: string
  onPronto: (grupoId: string) => Promise<void> | void
  modoInicial?: 'criar' | 'entrar'
  codigoInicial?: string
  onCancelar?: () => void
}) {
  const primeira = !onCancelar
  const [modo, setModo] = useState<'criar' | 'entrar'>(modoInicial ?? (codigoInicial ? 'entrar' : 'criar'))
  const [seuNome, setSeuNome] = useState(nomeSugerido)
  const [nomeGrupo, setNomeGrupo] = useState(primeira ? 'Nossos passeios' : '')
  const [codigo, setCodigo] = useState(codigoInicial.toUpperCase())
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!seuNome.trim()) return setErro('Diga como quer ser chamado.')
    if (modo === 'criar' && !primeira && !nomeGrupo.trim()) return setErro('Dê um nome para a lista.')
    setOcupado(true)
    setErro('')
    try {
      const gid = modo === 'criar'
        ? await criarGrupo(nomeGrupo.trim() || 'Nossos passeios', seuNome.trim())
        : await entrarNoGrupo(codigo, seuNome.trim())
      if (new URLSearchParams(window.location.search).has('convite')) window.history.replaceState(window.history.state, '', window.location.pathname)
      await onPronto(gid)
    } catch (err) {
      setErro(friendlyError(err))
      setOcupado(false)
    }
  }

  const titulo = primeira ? 'Vamos começar' : modo === 'criar' ? 'Nova lista' : 'Entrar numa lista'
  const sub = primeira
    ? 'Crie a lista de vocês ou entre na lista de quem te convidou.'
    : modo === 'criar'
      ? 'Uma lista para outra turma, como uma viagem com os amigos. Depois é só mandar o código.'
      : 'Digite o código que te mandaram. Suas outras listas continuam aqui.'

  return (
    <main className="app sem-abas">
      {onCancelar && (
        <div className="barra-volta">
          <button type="button" className="voltar" onClick={onCancelar}>Cancelar</button>
        </div>
      )}
      <div className="topo"><h1 className="titulo">{titulo}</h1></div>
      <p className="sub">{sub}</p>
      <div className="segmentos" role="group" aria-label="Como começar" style={{ marginTop: 20 }}>
        <button type="button" aria-pressed={modo === 'criar'} onClick={() => setModo('criar')}>{primeira ? 'Criar lista' : 'Nova lista'}</button>
        <button type="button" aria-pressed={modo === 'entrar'} onClick={() => setModo('entrar')}>Tenho um código</button>
      </div>
      <form className="form" onSubmit={enviar}>
        {modo === 'criar' ? (
          <label className="campo">
            <span>Nome da lista</span>
            <input className="entrada" value={nomeGrupo} maxLength={60} placeholder="Ex.: Chile com a galera" onChange={(e) => setNomeGrupo(e.target.value)} />
          </label>
        ) : (
          <label className="campo">
            <span>Código de convite</span>
            <input className="entrada" value={codigo} maxLength={6} autoCapitalize="characters" required
              style={{ letterSpacing: 4, fontWeight: 800 }} onChange={(e) => setCodigo(e.target.value.toUpperCase())} />
          </label>
        )}
        <label className="campo">
          <span>Seu nome nesta lista</span>
          <input className="entrada" value={seuNome} maxLength={40} autoComplete="given-name" onChange={(e) => setSeuNome(e.target.value)} />
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="botao" disabled={ocupado}>{modo === 'criar' ? 'Criar lista' : 'Entrar na lista'}</button>
      </form>
    </main>
  )
}
