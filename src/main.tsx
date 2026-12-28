import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource-variable/sofia-sans'
import '@fontsource-variable/sofia-sans-condensed'
import App from './App'
import { applyTheme, readThemePref } from './lib/theme'
import { applyEstacao, readCoresEstacao } from './lib/estacaoTema'
import './styles.css'

applyTheme(readThemePref())
applyEstacao(readCoresEstacao())

// Versão nova publicada: o app troca e recarrega sozinho; procura atualização ao voltar para a frente.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void reg.update().catch(() => {})
    })
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
