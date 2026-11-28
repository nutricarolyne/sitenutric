import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { apiKeysPlugin, getApiKey } from './server/apiKeysPlugin'
import { googleReviewsPlugin } from './server/googleReviewsPlugin'
import { mealAnalysisPlugin } from './server/mealAnalysisPlugin'

export default defineConfig(({ mode }) => {
  // Sem o prefixo VITE_, a chave fica só no servidor e nunca vai para o navegador.
  // O .env.local fica em apps/web, ao lado deste arquivo.
  const env = loadEnv(mode, import.meta.dirname, '')

  return {
    // No GitHub Pages o site fica em /sitenutric/ (o workflow passa BASE_PATH). No computador, na raiz.
    base: process.env.BASE_PATH ?? '/',
    plugins: [react(), tailwindcss(), apiKeysPlugin(import.meta.dirname, env), googleReviewsPlugin(() => getApiKey('GOOGLE_PLACES_API_KEY')), mealAnalysisPlugin()],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    // O navegador não usa variáveis do .env. Desligado, o Vite também não reinicia quando a tela
    // de chaves grava o .env.local: a chave nova já vale na hora pela memória do servidor.
    envDir: false,
    // Exceção: o endereço e a chave publishable do Supabase vão para o navegador (são públicos).
    // Vêm do .env.local no computador ou das variáveis do repositório no GitHub Pages.
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(env.VITE_SUPABASE_URL ?? ''),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''),
      // Número e nome da versão do app Android (o workflow do GitHub preenche).
      'import.meta.env.VITE_APP_VERSION_CODE': JSON.stringify(env.VITE_APP_VERSION_CODE ?? ''),
      'import.meta.env.VITE_APP_VERSION_NAME': JSON.stringify(env.VITE_APP_VERSION_NAME ?? ''),
      // Versão do site: o commit publicado (no GitHub) ou "local" no computador.
      'import.meta.env.VITE_SITE_VERSION': JSON.stringify(process.env.GITHUB_SHA?.slice(0, 7) ?? 'local'),
    },
    // Aceita conexões de outros computadores da rede, como os da Radmin VPN.
    server: { host: true },
  }
})
