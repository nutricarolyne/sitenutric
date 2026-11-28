# App de celular

Esta pasta guarda o app de celular quando ele for publicado nas lojas. Por enquanto o código ainda não está aqui. O app usa as mesmas telas do site.

## Como funciona hoje (base pronta)

O site já é um app instalável (PWA):

- `apps/web/public/manifest.webmanifest`: nome, cores e ícones do app.
- `apps/web/public/icones/`: ícones gerados a partir do logo. O "maskable" tem margem para o Android poder recortar em círculo.
- `apps/web/public/sw.js`: guarda uma cópia das páginas para abrir sem internet. Só é ativado na versão publicada (`npm run build`), não no `npm run dev`.

Para instalar, abra o site publicado no celular:

- **Android (Chrome):** menu ⋮ → "Instalar app".
- **iPhone (Safari):** Compartilhar → "Adicionar à Tela de Início".

Esses passos estão explicados para as pacientes na página **Baixe o app** (`/app`), que abre sozinha a versão do celular dela (`/app/android` ou `/app/iphone`). No Android com Chrome aparece também um botão "Instalar app" que faz tudo num toque. A página principal tem a seção "Baixe seu app" (link "App" no menu) e a área da paciente mostra um cartão "Baixe seu app" enquanto ela não abrir pelo ícone. O código da instalação fica em `apps/web/src/lib/installApp.ts`.

A instalação exige HTTPS, ou seja, o site precisa estar publicado. Pelo endereço da Radmin VPN dá para abrir no navegador do celular, mas não para instalar.

## Emulador Android (para criar e testar o app)

Os scripts ficam em `ferramentas/`. Dê dois cliques no `.cmd`:

| Script | O que faz |
|---|---|
| `instalar-android.cmd` | Baixa o Java 21 (Eclipse Temurin), as ferramentas do Android do Google, o SDK 36 e a imagem do Android 15, e cria o celular virtual "Carol" com 2 GB de RAM e 2 núcleos. Pede para aceitar as licenças do Google. Download de cerca de 2,5 GB; ocupa cerca de 8 GB. Se parar no meio, é só rodar de novo. |
| `abrir-emulador.cmd` | Abre o celular virtual com as opções mais leves (sem áudio e sem animação de início). Fechar a janela desliga. |
| `remover-android.cmd` | Fecha o emulador e apaga tudo o que a instalação colocou. Pede para digitar REMOVER. |

Tudo fica em `%USERPROFILE%\AndroidDev`, inclusive o celular virtual e o cache do Gradle. Fora dessa pasta, a instalação só cria as variáveis de usuário `JAVA_HOME`, `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `ANDROID_AVD_HOME`, `ANDROID_USER_HOME` e `GRADLE_USER_HOME` e põe 4 pastas no PATH. A remoção desfaz isso e devolve o valor que existia antes.

O emulador precisa da aceleração do processador (Plataforma do Hipervisor do Windows). A instalação confere e, se estiver desligada, mostra o comando para ligar. Ligar pede administrador e reiniciar o PC.

Para pesar ainda menos: dá para testar no próprio celular Android, ligado no USB com a "Depuração USB" ativada. Aí o emulador nem precisa abrir.

## Próximo passo: lojas

Quando o servidor existir, esta pasta recebe o projeto do Capacitor, que empacota o mesmo código do site como app de Android e iPhone. Assim dá para ter notificações e câmera. Precisa de:

1. Decidir o identificador do app (ex.: `br.com.nomedoapp`) e o nome na loja.
2. Conta de desenvolvedor no Google Play e na Apple.
3. Android Studio (Android) e um Mac com Xcode (iPhone).

## Referência de telas

O protótipo da área da paciente no celular está em `notas/produto/prototipos/app-paciente-v5.html`.
