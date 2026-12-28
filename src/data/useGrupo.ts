import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { todayISO } from '../domain/dates'
import { REGRAS_PADRAO } from '../domain/aviso'
import { escolherLista } from '../domain/listas'
import { criarRecarga } from '../lib/recarga'
import type { Grupo, Membro, Passeio, Regras } from '../domain/types'

export interface EstadoGrupo {
  loading: boolean
  error: string | null
  /** Da lista aberta: */
  eu: Membro | null
  grupo: Grupo | null
  membros: Membro[]
  passeios: Passeio[]
  regras: Regras
  /** De todas as listas da pessoa: */
  listas: Grupo[]
  meusMembros: Membro[]
  todosPasseios: Passeio[]
  regrasDe: (grupoId: string) => Regras
  trocarLista: (grupoId: string) => void
  hoje: string
  reload: () => Promise<void>
}

interface Carregado {
  loading: boolean
  error: string | null
  listas: Grupo[]
  meusMembros: Membro[]
  todosMembros: Membro[]
  todosPasseios: Passeio[]
  hoje: string
}

const LISTA = 'passeios-lista'
function lerLista(): string | null {
  try { return localStorage.getItem(LISTA) } catch { return null }
}

/** Carrega as listas de quem entrou e acompanha as mudanças ao vivo. */
export function useGrupo(userId: string): EstadoGrupo {
  const [s, setS] = useState<Carregado>({
    loading: true, error: null, listas: [], meusMembros: [], todosMembros: [], todosPasseios: [], hoje: todayISO(),
  })
  const [salva, setSalva] = useState(lerLista)

  const reload = useMemo(() => criarRecarga<Carregado>(
    async () => {
      const meus = await supabase.from('pa_membros').select('*').eq('user_id', userId)
      if (meus.error) throw meus.error
      const meusMembros = (meus.data ?? []) as Membro[]
      const vazio = { loading: false, error: null, listas: [], meusMembros: [], todosMembros: [], todosPasseios: [], hoje: todayISO() }
      if (!meusMembros.length) return vazio
      const ids = meusMembros.map((m) => m.grupo_id)
      const [grupos, membros, passeios] = await Promise.all([
        supabase.from('pa_grupos').select('*').in('id', ids).order('criado_em'),
        supabase.from('pa_membros').select('*').in('grupo_id', ids).order('entrou_em'),
        supabase.from('pa_passeios').select('*').in('grupo_id', ids).order('created_at'),
      ])
      for (const r of [grupos, membros, passeios]) if (r.error) throw r.error
      return {
        loading: false, error: null, listas: (grupos.data ?? []) as Grupo[], meusMembros,
        todosMembros: (membros.data ?? []) as Membro[], todosPasseios: (passeios.data ?? []) as Passeio[], hoje: todayISO(),
      }
    },
    setS,
    (e) => setS((old) => ({ ...old, loading: false, error: e instanceof Error ? e.message : String(e) })),
  ), [userId])

  useEffect(() => {
    void reload()
    const onVisible = () => { if (document.visibilityState === 'visible') void reload() }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [reload])

  const ids = s.meusMembros.map((m) => m.grupo_id).sort().join(',')
  useEffect(() => {
    if (!ids) return
    const canal = supabase
      .channel(`pa-listas-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pa_passeios', filter: `grupo_id=in.(${ids})` }, () => void reload())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pa_membros', filter: `grupo_id=in.(${ids})` }, () => void reload())
      // O Supabase não filtra exclusões; sem estes, o que some no outro celular só sumiria ao reabrir o app.
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'pa_passeios' }, () => void reload())
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'pa_membros' }, () => void reload())
      .subscribe()
    return () => { void supabase.removeChannel(canal) }
  }, [ids, userId, reload])

  const trocarLista = useCallback((grupoId: string) => {
    setSalva(grupoId)
    try { localStorage.setItem(LISTA, grupoId) } catch { /* sem armazenamento */ }
  }, [])

  return useMemo(() => {
    const aberta = escolherLista(s.meusMembros, salva)
    const grupo = s.listas.find((l) => l.id === aberta) ?? null
    const regrasDe = (grupoId: string) => s.listas.find((l) => l.id === grupoId)?.regras ?? REGRAS_PADRAO
    return {
      loading: s.loading,
      error: s.error,
      eu: s.meusMembros.find((m) => m.grupo_id === aberta) ?? null,
      grupo,
      membros: s.todosMembros.filter((m) => m.grupo_id === aberta),
      passeios: s.todosPasseios.filter((p) => p.grupo_id === aberta),
      regras: grupo?.regras ?? REGRAS_PADRAO,
      listas: s.listas,
      meusMembros: s.meusMembros,
      todosPasseios: s.todosPasseios,
      regrasDe,
      trocarLista,
      hoje: s.hoje,
      reload,
    }
  }, [s, salva, trocarLista, reload])
}
