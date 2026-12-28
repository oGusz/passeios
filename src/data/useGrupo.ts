import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { todayISO } from '../domain/dates'
import { REGRAS_PADRAO } from '../domain/aviso'
import type { Grupo, Membro, Passeio, Regras } from '../domain/types'

export interface EstadoGrupo {
  loading: boolean
  error: string | null
  eu: Membro | null
  grupo: Grupo | null
  membros: Membro[]
  passeios: Passeio[]
  regras: Regras
  hoje: string
  reload: () => Promise<void>
}

/** Carrega o grupo de quem entrou e acompanha as mudanças ao vivo. */
export function useGrupo(userId: string): EstadoGrupo {
  const [s, setS] = useState<Omit<EstadoGrupo, 'reload' | 'regras'>>({
    loading: true, error: null, eu: null, grupo: null, membros: [], passeios: [], hoje: todayISO(),
  })
  const seq = useRef(0)

  const reload = useCallback(async () => {
    const minha = ++seq.current
    try {
      const eu = await supabase.from('pa_membros').select('*').eq('user_id', userId).maybeSingle()
      if (eu.error) throw eu.error
      if (!eu.data) {
        if (minha === seq.current) setS({ loading: false, error: null, eu: null, grupo: null, membros: [], passeios: [], hoje: todayISO() })
        return
      }
      const gid = (eu.data as Membro).grupo_id
      const [grupo, membros, passeios] = await Promise.all([
        supabase.from('pa_grupos').select('*').eq('id', gid).single(),
        supabase.from('pa_membros').select('*').eq('grupo_id', gid).order('entrou_em'),
        supabase.from('pa_passeios').select('*').eq('grupo_id', gid).order('created_at'),
      ])
      for (const r of [grupo, membros, passeios]) if (r.error) throw r.error
      if (minha !== seq.current) return
      setS({
        loading: false, error: null, eu: eu.data as Membro, grupo: grupo.data as Grupo,
        membros: (membros.data ?? []) as Membro[], passeios: (passeios.data ?? []) as Passeio[], hoje: todayISO(),
      })
    } catch (e) {
      if (minha === seq.current) setS((old) => ({ ...old, loading: false, error: e instanceof Error ? e.message : String(e) }))
    }
  }, [userId])

  useEffect(() => {
    void reload()
    const onVisible = () => { if (document.visibilityState === 'visible') void reload() }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [reload])

  const gid = s.grupo?.id
  useEffect(() => {
    if (!gid) return
    const canal = supabase
      .channel(`pa-grupo-${gid}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pa_passeios', filter: `grupo_id=eq.${gid}` }, () => void reload())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pa_membros', filter: `grupo_id=eq.${gid}` }, () => void reload())
      .subscribe()
    return () => { void supabase.removeChannel(canal) }
  }, [gid, reload])

  return { ...s, regras: s.grupo?.regras ?? REGRAS_PADRAO, reload }
}
