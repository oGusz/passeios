import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { entrarComGoogle, friendlyError } from '../data/api'

export default function Login() {
  const [modo, setModo] = useState<'entrar' | 'criar'>('entrar')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setOcupado(true)
    setErro('')
    setAviso('')
    try {
      if (modo === 'criar') {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: senha })
        if (error) throw error
        if (!data.session) setAviso('Enviamos um link de confirmação para o seu e-mail. Confirme e depois entre.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
        if (error) throw error
      }
    } catch (err) {
      setErro(friendlyError(err))
    } finally {
      setOcupado(false)
    }
  }

  async function google() {
    setOcupado(true)
    setErro('')
    try {
      await entrarComGoogle()
    } catch (err) {
      setErro(friendlyError(err))
      setOcupado(false)
    }
  }

  return (
    <main className="app sem-abas">
      <div className="topo">
        <h1 className="titulo">{modo === 'entrar' ? 'Passeios' : 'Criar conta'}</h1>
      </div>
      <p className="sub">Guardem os lugares que querem conhecer, marquem a data e saibam a hora de comprar.</p>
      <button type="button" className="botao contorno" style={{ marginTop: 24 }} disabled={ocupado} onClick={google}>
        Continuar com Google
      </button>
      <p className="separador">ou com e-mail e senha</p>
      <form className="form" style={{ paddingTop: 0 }} onSubmit={enviar}>
        <label className="campo">
          <span>E-mail</span>
          <input className="entrada" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="campo">
          <span>Senha</span>
          <input className="entrada" type="password" minLength={6} required value={senha}
            autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} onChange={(e) => setSenha(e.target.value)} />
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        {aviso && <p className="vazio" role="status">{aviso}</p>}
        <button className="botao" disabled={ocupado}>{modo === 'entrar' ? 'Entrar' : 'Criar conta'}</button>
      </form>
      <button type="button" className="botao contorno" style={{ marginTop: 12, border: 0 }} onClick={() => setModo(modo === 'entrar' ? 'criar' : 'entrar')}>
        {modo === 'entrar' ? 'Ainda não tenho conta' : 'Já tenho conta'}
      </button>
    </main>
  )
}
