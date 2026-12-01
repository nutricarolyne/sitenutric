# App de celular

O app Android usa o **Capacitor**: ele empacota as mesmas telas do site (`apps/web`) num app de verdade. O que muda no site muda no app no próximo APK.

| Arquivo | O que é |
|---|---|
| `capacitor.config.ts` | Nome do app (**Deméter App**), identificador (`br.com.nutricarol.app`) e a pasta das telas (`../web/dist`). |
| `android/` | Projeto Android gerado pelo Capacitor, com os ícones e a tela de abertura com o logo da Carolyne. |
| `ferramentas/gerar-apk.cmd` | Gera o APK de teste e instala no celular virtual. |

## Gerar o app e abrir no emulador

1. Uma vez só: `ferramentas/instalar-android.cmd` (Java, Android SDK e o celular virtual "Carol").
2. Dê dois cliques em `ferramentas/gerar-apk.cmd`. Ele:
   - instala as bibliotecas (`npm install`) e faz o build do site;
   - copia as telas para o app (`cap sync`) e gera o APK com o Gradle (a primeira vez baixa uns 500 MB e leva alguns minutos);
   - liga o emulador, se não estiver ligado, instala e abre o app.
3. O APK fica em `apps/celular/Demeter-App-teste.apk`. Dá para mandar para um celular Android e instalar (o Android pede para permitir apps desta origem).

O app usa o banco de verdade se `apps/web/.env.local` tiver `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Sem eles, abre no modo de teste.

Dentro do app: abre direto no login, não usa o service worker, e os links de e-mail e convite apontam para o site publicado.

## APK gerado pelo GitHub

O workflow **App Android (teste)** (`.github/workflows/app-android.yml`) gera o APK a cada mudança na `main` e publica em **Releases** como `app-teste-<número>` (pré-lançamento). O app procura versão nova a cada 6 horas e em Perfil → "Verificar atualizações".

- Sem os segredos da chave, o APK sai assinado com a chave de depuração, que muda a cada execução: para atualizar, é preciso desinstalar antes.
- Com os segredos `ANDROID_KEYSTORE_BASE64` e `ANDROID_KEYSTORE_PASSWORD` no GitHub (Settings → Secrets and variables → Actions), todos os APKs saem com a mesma chave e atualizam por cima. A chave e a senha estão no computador, fora do repositório.

## Notificações

- **Lembrete de beber água** (aba Água): a paciente escolhe os horários (ex.: 12:00) e quanto beber em cada um. A notificação repete todo dia, mesmo com o app fechado e sem internet, e tem o botão "Já bebi", que registra a água sem abrir o app. Os horários ficam guardados no próprio celular.
- **Meta diária** (aba Água): mostra a hidratação recomendada (a do plano ou, sem ela, 35 ml por kg do último peso) e a paciente pode definir a própria meta, que passa a valer no copo e no gráfico. Fica salva no servidor.
- **Aviso de consulta:** um dia antes e uma hora antes de cada consulta agendada ou confirmada.
- **Testar notificações:** em Meu perfil.
- Tocar na notificação abre a tela certa (Água ou Consultas).
- **Push enviado pelo servidor** (ex.: a Carolyne publica uma dieta e a paciente recebe na hora) precisa de um projeto no Firebase (gratuito) e do arquivo `google-services.json`. Quando existir, entra o plugin `@capacitor/push-notifications` e uma função no Supabase para enviar.

## Lojas: decidido não publicar (01/12/2026)

O app **não vai para a Google Play nem para a App Store**. No Android, a paciente instala o APK pela página **Baixe o app** (`/app/android`); no iPhone, usa o site instalado pela tela de início. Ambos aparecem no celular como **Deméter App**.

- O identificador continua `br.com.nutricarol.app` (invisível para as pacientes).
- Como não está em loja, o app pode continuar se atualizando pelo GitHub (Releases) e não precisa de login com Apple.
- Se um dia for para as lojas: conta Google Play (US$ 25, uma vez) e Apple Developer (US$ 99 por ano), exclusão de conta dentro do app, tirar a atualização pelo GitHub, pacote AAB e versão iOS.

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
| `gerar-apk.cmd` | Gera o APK com as telas atuais e instala no celular virtual (veja acima). |
| `remover-android.cmd` | Fecha o emulador e apaga tudo o que a instalação colocou. Pede para digitar REMOVER. |

Tudo fica em `%USERPROFILE%\AndroidDev`, inclusive o celular virtual e o cache do Gradle. Fora dessa pasta, a instalação só cria as variáveis de usuário `JAVA_HOME`, `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `ANDROID_AVD_HOME`, `ANDROID_USER_HOME` e `GRADLE_USER_HOME` e põe 4 pastas no PATH. A remoção desfaz isso e devolve o valor que existia antes.

O emulador precisa da aceleração do processador (Plataforma do Hipervisor do Windows). A instalação confere e, se estiver desligada, mostra o comando para ligar. Ligar pede administrador e reiniciar o PC.

Para pesar ainda menos: dá para testar no próprio celular Android, ligado no USB com a "Depuração USB" ativada. Aí o emulador nem precisa abrir.

## Referência de telas

O protótipo da área da paciente no celular está em `notas/produto/prototipos/app-paciente-v5.html`.
