import { supabase } from '../lib/supabase'
import { oauthRedirectUrl } from '../lib/oauth'
import { paraSalvar } from '../domain/salvar'
import type { Passeio, Regras } from '../domain/types'

const MENSAGENS: Record<string, string> = {
  pa_grupos_nome_check: 'Dê um nome para a lista (até 60 letras).',
  codigo_invalido: 'Código não encontrado. Confira e tente de novo.',
  nao_autenticado: 'Sua sessão expirou. Entre de novo.',
  'Invalid login credentials': 'E-mail ou senha incorretos.',
  'User already registered': 'Já existe uma conta com esse e-mail. Use "Entrar".',
  'Email not confirmed': 'Confirme seu e-mail pelo link que enviamos e tente de novo.',
  'provider is not enabled': 'O login com Google ainda não foi ativado.',
  pa_data_conforme_quando: 'Escolha a data ou marque "Sem data".',
  pa_fim_depois: 'O último dia precisa ser depois do primeiro.',
  'Não encontramos o clima': 'Não encontramos o clima desse lugar. Confira o nome do local.',
}

export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String(e.message) : String(e)
  for (const [chave, texto] of Object.entries(MENSAGENS)) if (msg.includes(chave)) return texto
  if (msg.includes('Password should be')) return 'A senha precisa ter pelo menos 6 caracteres.'
  return 'Algo deu errado. Confira sua internet e tente de novo.'
}

function check<T>(res: { data: T; error: unknown }): T {
  if (res.error) throw res.error
  return res.data
}

export async function entrarComGoogle(): Promise<void> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: oauthRedirectUrl(window.location.href), queryParams: { prompt: 'select_account' } },
  })
  if (error) throw error
}

export async function criarGrupo(nome: string, seuNome: string): Promise<string> {
  return check(await supabase.rpc('pa_criar_grupo', { p_nome: nome, p_seu_nome: seuNome })) as string
}

export async function entrarNoGrupo(codigo: string, seuNome: string): Promise<string> {
  return check(await supabase.rpc('pa_entrar_grupo', { p_codigo: codigo, p_seu_nome: seuNome })) as string
}

export async function sairDoGrupo(grupoId: string): Promise<void> {
  check(await supabase.rpc('pa_sair_grupo', { p_grupo: grupoId }))
}

export async function renomearLista(grupoId: string, nome: string): Promise<void> {
  check(await supabase.from('pa_grupos').update({ nome }).eq('id', grupoId))
}

export type CamposPasseio = Omit<Passeio, 'id' | 'created_at' | 'comprado_em'>

export async function salvarPasseio(campos: CamposPasseio, id?: string): Promise<Passeio> {
  const q = id
    ? supabase.from('pa_passeios').update(paraSalvar(campos, id)).eq('id', id)
    : supabase.from('pa_passeios').insert(campos)
  return check(await q.select().single()) as Passeio
}

export async function apagarPasseio(id: string): Promise<void> {
  check(await supabase.from('pa_passeios').delete().eq('id', id))
}

export async function marcarComprado(id: string, comprado: boolean): Promise<void> {
  check(await supabase.from('pa_passeios').update({ comprado_em: comprado ? new Date().toISOString() : null }).eq('id', id))
}

export async function salvarClima(id: string, clima: Passeio['clima']): Promise<void> {
  check(await supabase.from('pa_passeios').update({ clima }).eq('id', id))
}

export async function salvarRegras(grupoId: string, regras: Regras): Promise<void> {
  check(await supabase.from('pa_grupos').update({ regras }).eq('id', grupoId))
}

export async function mudarMeuNome(membroId: string, nome: string): Promise<void> {
  check(await supabase.from('pa_membros').update({ nome }).eq('id', membroId))
}

/** Muda a data mantendo a duração de um passeio de vários dias. */
export async function mudarData(id: string, data: string, data_fim: string | null): Promise<void> {
  check(await supabase.from('pa_passeios').update({ data, data_fim }).eq('id', id))
}
