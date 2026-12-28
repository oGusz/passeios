export type ThemePref = 'auto' | 'light' | 'dark'

const KEY = 'cogitare-tema'

export function parseThemePref(value: string | null): ThemePref {
  return value === 'light' || value === 'dark' ? value : 'auto'
}

/** Automático não força nada: o CSS segue o tema do celular. */
export function themeAttribute(pref: ThemePref): 'light' | 'dark' | null {
  return pref === 'auto' ? null : pref
}

export function readThemePref(): ThemePref {
  try {
    return parseThemePref(localStorage.getItem(KEY))
  } catch {
    return 'auto'
  }
}

export function applyTheme(pref: ThemePref): void {
  const attr = themeAttribute(pref)
  if (attr) document.documentElement.setAttribute('data-theme', attr)
  else document.documentElement.removeAttribute('data-theme')
}

export function saveThemePref(pref: ThemePref): void {
  try {
    localStorage.setItem(KEY, pref)
  } catch {
    // Sem armazenamento: o tema vale só até fechar o app.
  }
  applyTheme(pref)
}
