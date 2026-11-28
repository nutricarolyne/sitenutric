import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource/playfair-display/500.css'
import '@fontsource/playfair-display/500-italic.css'
import './index.css'
import { App } from './App'
import { asset, BASE } from './lib/asset'
import { noApp } from './lib/nativo'
// Começa a ouvir o pedido de instalação do Android antes de qualquer página abrir.
import './lib/installApp'
import { AppToaster } from './components/ui/AppToaster'
import { ConfirmProvider } from './components/ui/ConfirmDialog'
import { AuthProvider } from './data/auth'
import { AppDataProvider } from './data/store'

// Só na versão publicada: no desenvolvimento a cópia guardada atrapalharia ver as mudanças.
// No app Android as telas já vêm dentro do app; o service worker não é usado.
if (import.meta.env.PROD && !noApp && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register(asset('sw.js'), { scope: BASE }))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* No GitHub Pages o site fica dentro de /sitenutric/. */}
    <BrowserRouter basename={BASE.replace(/\/$/, '') || '/'}>
      <AppDataProvider>
        <AuthProvider>
          <ConfirmProvider>
            <App />
          </ConfirmProvider>
          <AppToaster />
        </AuthProvider>
      </AppDataProvider>
    </BrowserRouter>
  </StrictMode>,
)
