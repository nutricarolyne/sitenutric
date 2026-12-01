import type { CapacitorConfig } from '@capacitor/cli'

// App Android que empacota as telas do site (apps/web). O build do site vai para apps/web/dist.
// O identificador (appId) não muda depois de publicar na Google Play: decidir antes de publicar.
const config: CapacitorConfig = {
  appId: 'br.com.nutricarol.app',
  appName: 'Deméter App',
  webDir: '../web/dist',
  server: {
    // As telas rodam em https://localhost dentro do app.
    androidScheme: 'https',
  },
  android: {
    // Fundo enquanto o app abre, na cor do site.
    backgroundColor: '#f9f2ec',
  },
}

export default config
