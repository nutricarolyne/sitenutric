# CLAUDE.md: guia de referência e desenvolvimento

Fonte central de contexto do projeto **sitenutric**: site, painéis e app Android da nutricionista Carolyne Pereira. **Leia este arquivo inteiro antes de qualquer alteração.**

- Criado em 22/12/2026, a partir da análise do código da branch `miguel` (commit `944f311`, igual à `main`).
- Legenda usada no documento:
  - **[Fato]:** verificado no código, na configuração ou nas notas do repositório.
  - **[Recomendação]:** sugestão desta análise, ainda não decidida.
  - **[A confirmar]:** informação não verificável no repositório, que depende do responsável pelo projeto.
- Detalhes que já existem em outros arquivos não são copiados para cá; este documento aponta para eles. As notas em `notas/` continuam valendo, e este arquivo é o índice e a regra geral.

---

## 0. Regras permanentes e obrigatórias

Valem para toda sessão de desenvolvimento, humana ou com assistente de IA:

1. É **proibido** inserir marcas-d'água, assinaturas, créditos ou referências promocionais ao Claude Code no projeto.
2. O Claude **não** deve ser adicionado como autor, coautor, desenvolvedor ou codesenvolvedor do projeto, incluindo commits, pull requests, documentação, comentários e arquivos de código. **Não** usar trailers como `Co-authored-by` referentes ao Claude, nem rodapés do tipo "Generated with Claude Code" em PRs.
3. Antes de realizar qualquer alteração no projeto, consultar obrigatoriamente este `CLAUDE.md` e respeitar suas instruções.
4. Após cada alteração relevante, atualizar este documento com as informações impactadas.
5. Registrar decisões técnicas, funcionalidades implementadas, pendências, padrões de desenvolvimento e mudanças arquiteturais. Use a seção correspondente daqui e, para decisões, também uma nota em `notas/decisoes/AAAA-MM-DD-assunto.md`, como o projeto já faz.
6. Considerar este documento como a fonte central de contexto do projeto, garantindo continuidade entre diferentes sessões de desenvolvimento.
7. Não armazenar senhas, tokens, chaves de API ou outros segredos neste documento, nem em qualquer arquivo versionado.
8. Não registrar funcionalidades como concluídas sem que tenham sido efetivamente implementadas e, quando aplicável, testadas.
9. Não tomar decisões arquiteturais relevantes sem autorização do responsável pelo projeto.
10. Preservar o histórico das decisões relevantes, evitando sobrescrever informações importantes sem registrar o motivo da mudança. Em vez de apagar, marque como "substituído em DD/MM/AAAA por..." e mantenha o texto antigo.

Regras que já existiam no projeto e continuam valendo (de `notas/regras/padroes-de-qualidade.md` e `notas/LEIA-ME.md`):

- Não fazer commit nem push sem pedido. Quando pedirem: commits pequenos, um assunto por commit, e atualizar a branch pela `main` antes de enviar.
- Não trazer framework nem dependência nova sem pedido explícito.
- Não inventar regra de negócio. Se algo estiver ambíguo, perguntar antes de decidir.
- Ao terminar, explicar em português o que mudou, como funciona e como foi validado, dizendo com clareza o que foi testado e o que não foi.
- Senha real, chave de API e dado de paciente real nunca entram no repositório (que é **público**) nem nas notas.
- Notas escritas em português, diretas, para quem não programa entender.

---

## 1. Contexto e objetivos do projeto

- **[Fato]** Repositório `nutricarolyne/sitenutric` (público), na organização GitHub `nutricarolyne`. Donos: Carolyne Pereira (`nutricarolynepereira`) e Miguel Tobias (`SrTob`), com os mesmos poderes. Material bruto ou privado fica no repositório privado `nutricarolyne/sitenutric-arquivos`, nunca aqui.
- **[Fato]** O produto atende **uma nutricionista**, a Carolyne Pereira (saúde da mulher: emagrecimento, fertilidade, endometriose, SOP, gestação). Tem quatro públicos:
  - **Visitante:** página pública com o perfil, especialidades, depoimentos do Google, dúvidas, agendamento por WhatsApp e download do app.
  - **Nutricionista:** painel com pacientes, prontuário, agenda, dietas, diário das pacientes, mensagens, materiais e financeiro.
  - **Paciente:** área em formato de app (`/minha-area`), no navegador, como PWA ou no app Android "Deméter App".
  - **Admin técnico:** contas, aparência, configurações e verificações do sistema. Não lê fichas clínicas.
- **[Fato]** Histórico de escopo: em 27/11/2026 o projeto virou "plataforma para várias nutricionistas" e, no mesmo dia, voltou a ser de uma nutricionista só (`notas/decisoes/2026-11-27-plataforma.md` e `2026-11-27-uma-nutricionista.md`). O `ownerId` foi mantido nos registros do lado do site para deixar a porta aberta.
- **Direção atual (decidida pelo responsável em 22/12/2026):** o foco é o **projeto da Carolyne, de uma nutricionista só**. Novas funcionalidades e correções são feitas para ela.
  - A **plataforma SaaS para nutricionistas** fica para **bem mais à frente**. A ideia é reaproveitar as funções já prontas, em vez de transformar este projeto em multi-inquilino agora.
  - Enquanto isso: **não** fazer mudanças de arquitetura voltadas ao SaaS, como inquilinos no banco, cobrança ou marca da plataforma. Mantenha as regras reaproveitáveis no `pacotes/nucleo`, sem dados da Carolyne fixos no código, como o projeto já faz.
  - **[Fato]** Hoje o banco **não** suporta várias nutricionistas (seção 15, item D1). Isso é aceitável enquanto o projeto for só da Carolyne.
  - **[A confirmar], quando o SaaS voltar à pauta:** prazo, cobrança, nome e marca, se o método da Carolyne poderá ser usado por outras nutricionistas, e página pública por nutricionista. Exige decisão do responsável (regra 9).

---

## 2. Arquitetura do sistema

```
Navegador / PWA / App Android (Capacitor, WebView)
        │  mesmo código React (apps/web) — no app, empacotado dentro do APK
        ▼
apps/web (React SPA, Vite) ── usa ──► pacotes/nucleo (regras e tipos em TypeScript puro)
        │
        ├── com VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY → Supabase (modo real)
        │       • Auth (e-mail/senha, convite, Google OAuth)
        │       • PostgreSQL com RLS em todas as tabelas + funções RPC
        │       • Storage privado (buckets `diario` e `exames`)
        │       • Edge Functions: `analisar-prato` (Gemini) e `avaliacoes` (Google Places)
        │
        └── sem essas variáveis → "modo de teste": tudo no localStorage do navegador
                (contas de teste fixas em apps/web/src/data/accounts.ts)

Só no computador (npm run dev / preview): plugins do Vite em apps/web/server
        /api/avaliacoes, /api/chaves, /api/ia/status, /api/analisar-prato
```

- **[Fato]** Não existe servidor próprio. O "backend" é o Supabase (BaaS) mais duas Edge Functions. A pasta `apps/servidor` citada nas notas antigas **não existe**.
- **[Fato]** A camada de dados do site tem dois modos, escolhidos pelas variáveis de ambiente. Os detalhes estão em `notas/decisoes/2026-11-28-site-conectado.md`.
  - **Local:** `apps/web/src/data/storage.ts`, a única camada que lê e grava no localStorage e valida o que leu.
  - **Nuvem:** `apps/web/src/data/nuvem.ts`. Carrega tudo o que a conta pode ver ao entrar, envia só a diferença a cada mudança e recarrega ao voltar para a aba depois de 1 minuto.
  - As telas usam só `useAppData()` (`data/store.tsx`) e `useAuth()` (`data/auth.tsx`).
- **[Fato]** O app Android é uma casca **Capacitor 8** sobre o build do site (`apps/web/dist`). O código nativo próprio é mínimo: `MainActivity.java` desliga o zoom e a rolagem elástica e expõe a ponte `AndroidImpressao` para imprimir ou gerar PDF.
- **[Fato]** O pedido à IA (instrução e formato da resposta) mora no núcleo (`pacotes/nucleo/src/mealAnalysis.ts`). O `supabase/functions/gerar.mjs` copia esse pedido para as Edge Functions, para site e servidor nunca divergirem. A resposta é conferida no site por `parseMealAnalysis`.

---

## 3. Stack tecnológica

Versões conforme os `package.json`, que usam faixas com `^`. As versões exatas ficam no `package-lock.json`.

| Camada | Tecnologia |
|---|---|
| Linguagem | TypeScript em tudo (`typescript ^7.0.2`) |
| Monorepo | npm workspaces (`apps/*`, `pacotes/*`) |
| Front-end | React `^19.3.1`, React Router `^8.5.1`, Vite `^8.3.5`, Tailwind CSS `^4.3.3` (`@tailwindcss/vite`) |
| UI e utilidades | lucide-react, framer-motion, recharts, sonner (avisos), clsx + tailwind-merge, date-fns, fontes Plus Jakarta Sans e Playfair Display, efeitos do Skiper UI (`components/ui/skiper-ui`) |
| Back-end (BaaS) | Supabase: Auth, PostgreSQL com RLS, Storage e Edge Functions (Deno). Cliente `@supabase/supabase-js ^2.119.2` |
| IA | Google Gemini (REST `generateContent`), modelo padrão `gemini-3.5-flash-lite`, trocável pelo segredo `GEMINI_MODEL` |
| Avaliações | Google Places API (New) |
| Mobile | Capacitor `^8` (Android), `@capacitor/local-notifications`, `@capacitor/browser` e `@capacitor/app` (login com Google no app, desde 22/12/2026). minSdk 24, compile/target SDK 36, Java 21 |
| PWA | `apps/web/public/manifest.webmanifest` e `sw.js` (rede primeiro, cópia offline, recebe foto compartilhada) |
| Testes | Vitest `^5.0.5` (núcleo e site), e testes de acesso em SQL (`supabase/testes`) |
| CI/CD | GitHub Actions + GitHub Pages + GitHub Releases (APK) |
| Node | README pede Node 22+, e a CI usa Node 22. **[Fato]** Neste computador está instalado o Node 26.15.1 em `C:\Program Files\nodejs`, que pode não estar no PATH do terminal |

---

## 4. Estrutura de diretórios

```
/
├── CLAUDE.md                 este documento
├── README.md                 visão geral e comandos
├── package.json              raiz dos workspaces (scripts dev, build, test, verificar)
├── apps/
│   ├── web/                  site + painéis + área da paciente + admin (React/Vite)
│   │   ├── src/
│   │   │   ├── App.tsx       todas as rotas (públicas, admin, paciente, nutricionista)
│   │   │   ├── pages/        uma tela por arquivo; pages/admin/ para o admin
│   │   │   ├── components/   por assunto (patients, plans, prontuario, paciente, diary, chat,
│   │   │   │                 financeiro, documentos, landing, layout, auth, admin…); ui/ = peças genéricas
│   │   │   ├── data/         storage.ts (local), nuvem.ts (Supabase), store.tsx (ações),
│   │   │   │                 auth.tsx (sessão), profile.ts, accounts.ts, mock/foods/planBase (exemplo)
│   │   │   ├── config/       textos e opções (site.ts, clinic.ts, navigation.ts, palettes.ts)
│   │   │   └── lib/          ajudas com navegador/React (asset, tema, notificações, atualização, nativo…)
│   │   ├── server/           plugins do Vite = "API" só no computador
│   │   ├── public/           logo, ícones, depoimentos, escalas, manifest, sw.js
│   │   └── .env.example      variáveis esperadas (o .env.local real é ignorado pelo Git)
│   └── celular/              app Android (Capacitor): capacitor.config.ts, android/, ferramentas/*.cmd|ps1
├── pacotes/nucleo/           regras e tipos compartilhados, TypeScript puro (sem React, sem DOM)
│   └── src/                  cpf, dates, ids, types, rules (regras clínicas), mealAnalysis,
│                             googleReviews, paciente, qpc, selectors, text, whatsapp, metodologia/
├── supabase/
│   ├── migrations/           estrutura do banco em ordem de data (já aplicada no projeto real)
│   ├── testes/               testes-de-acesso.sql (RLS; desfaz tudo ao final)
│   ├── functions/            Edge Functions geradas por gerar.mjs (analisar-prato, avaliacoes)
│   ├── emails/               modelos dos e-mails de login + gerar.py
│   └── contas-iniciais.sql   papéis das contas iniciais e ficha demo
├── notas/                    regras, decisões datadas, produto, auditoria (sem código)
└── .github/workflows/        verificar.yml, pages.yml, app-android.yml
```

**[Fato]** Arquivos e pastas ignorados pelo Git: `node_modules/`, `dist/`, `.env*` (menos `.env.example`), `*.local`, `*.zip`, `*.tgz`, `*.apk` e `notas/local/`.

---

## 5. Configuração dos ambientes

### Desenvolvimento local

```
npm install
npm run dev        # http://localhost:5173 (host: true → acessível pela rede/Radmin VPN)
```

| Comando | Efeito |
|---|---|
| `npm run dev` | Servidor de desenvolvimento do site |
| `npm run verificar` | `tsc --noEmit` em todos os workspaces |
| `npm test` | Vitest em todos os workspaces |
| `npm run build` | `tsc --noEmit` + `vite build` → `apps/web/dist` |
| `npm run preview` | Serve o build com os plugins do Vite |

- **[Fato]** Variáveis em `apps/web/.env.local`, que nunca vai para o repositório. Os nomes estão em `apps/web/.env.example`:
  - `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`: públicas por natureza. Sem elas, o site roda no **modo de teste**.
  - `GOOGLE_PLACES_API_KEY` e a chave do Gemini, só para os plugins locais. São salvas pelo Admin, em Funções e APIs → Chaves de API, que só funciona em `localhost`. Para liberar um nome novo de chave, acrescente em `API_KEYS` de `apps/web/server/apiKeysPlugin.ts`.
  - `GEMINI_BASE_URL`: aponta a análise para uma imitação local do Gemini, para testar sem custo.
- **[Fato]** `envDir: false` no Vite. O navegador só recebe as variáveis listadas em `define` no `vite.config.ts`.
- **[Fato]** `BASE_PATH` define o caminho base do site: `/` no computador e no domínio próprio. Arquivos de `public/` sempre entram por `asset()` (`lib/asset.ts`), nunca com caminho fixo começando em `/`.
- **[Fato]** Contas de teste: `notas/acessos-de-teste.md` (dados fictícios, públicos como o repositório).

### Produção (site)

- **[Fato]** GitHub Pages, publicado pelo workflow `pages.yml` a cada push na `main`, com `BASE_PATH=/` e domínio próprio `nutricarolynepereira.com.br`. O endereço antigo `nutricarolyne.github.io/sitenutric/` redireciona para o domínio. O workflow copia `index.html` para `404.html` para as rotas da SPA funcionarem.
- **[Fato]** As variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` vêm de GitHub → Settings → Secrets and variables → Actions → **Variables**.
- **[Fato]** Supabase: projeto `nutricarolynepereira`, região São Paulo (sa-east-1), plano **Free**. Segredos das Edge Functions: `GEMINI_API_KEY`, `GEMINI_MODEL` (opcional) e `GOOGLE_PLACES_API_KEY`.
- **[Fato]** Não há ambiente de homologação separado: existe um único projeto Supabase, usado pelo site publicado e pelo `npm run dev` com `.env.local`.
- **[A confirmar]** Se `README.md`, `notas/acessos-de-teste.md`, `notas/decisoes/2026-11-28-github.md` e a URL do site no Supabase Auth já foram atualizados para o domínio próprio. Os arquivos ainda citam `nutricarolyne.github.io/sitenutric/`.

### App Android

- **[Fato]** Build local: `apps/celular/ferramentas/instalar-android.cmd` (uma vez: Java 21, SDK 36 e emulador "Carol") e depois `gerar-apk.cmd`. Tudo fica em `%USERPROFILE%\AndroidDev`. Detalhes em `apps/celular/LEIA-ME.md`.
- **[Fato]** Build na CI: `app-android.yml` gera o APK a cada push na `main` que mexa em `apps/**`, `pacotes/**` ou no lockfile, e publica em Releases como `app-teste-<n>` (pré-lançamento). Com os segredos `ANDROID_KEYSTORE_BASE64` e `ANDROID_KEYSTORE_PASSWORD`, assina em release; sem eles, assina em debug, e cada versão pede para desinstalar a anterior.
- **[Fato]** No PC do Miguel, em 22/12/2026, foram instalados o Java 21, o SDK 36 e o emulador "Carol" (5,4 GB em `C:\Users\Miguel\AndroidDev`). O `gerar-apk.cmd` gerou o APK (cerca de 6,7 MB) e o app abriu no emulador, no modo de teste, porque não havia `.env.local`.
- **[Fato]** O `cap sync` reescreve `android/app/capacitor.build.gradle` e `android/capacitor.settings.gradle` com os plugins instalados (local-notifications, browser, app). A CI roda o `cap sync` antes do build, então esses dois arquivos só precisam acompanhar os plugins. **[Recomendação]** Commitar junto com a mudança de plugins.
- **[Fato]** Dentro do app: abre no `/login`, não usa o service worker, e os links de e-mail e convite apontam para `SITE_PUBLICO` (`lib/nativo.ts`).
- **[Fato]** Barras do celular (desde 22/12/2026): em WebView anterior à 140, o Capacitor encolhe a página para fora das barras, e o fundo atrás delas é o da janela. A ponte `AndroidBarras` (`MainActivity.java`) pinta esse fundo com `--color-canvas` (em cima) e `--color-surface` (embaixo), e troca os ícones para claros no tema escuro. Quem chama é `lib/barrasDoSistema.ts`, sempre que o tema ou a paleta mudam. Em WebView 140 ou mais nova, a página vai até as bordas, e cabeçalhos e barras usam `env(safe-area-inset-*)`.
- **[Fato]** Câmera: o `AndroidManifest.xml` declara `<queries>` para `IMAGE_CAPTURE`. Sem isso, a partir do Android 11, "Tirar foto" abre a galeria.

---

## 6. Regras obrigatórias de desenvolvimento

Além da seção 0:

- **Fluxo de branches:** trabalhar na branch pessoal (`miguel` ou `carol`) e entrar na `main` só por Pull Request. Todo push na `main` publica o site e gera APK.
- **Antes de editar:** ler a tela afetada e as vizinhas e seguir os nomes, a organização e o nível de complexidade que já existem.
- **Mudanças pequenas e focadas.**
- **Antes de dar por concluído** (de `padroes-de-qualidade.md`):
  - rodar `npm run verificar` e `npm test` e conferir o console do navegador;
  - testar o fluxo real: preencher, salvar, filtrar, lista vazia, teclado e tela estreita;
  - com mais de um perfil, testar os dois lados;
  - conferir `git status` para ver que só os arquivos pretendidos mudaram.
- **Banco:** toda mudança de estrutura vira um arquivo novo em `supabase/migrations/AAAA MM DD HHMMSS_assunto.sql`. Nunca editar uma migração já aplicada. Atualizar `supabase/testes/testes-de-acesso.sql` quando mudar regra de acesso. **[Fato]** As migrações são aplicadas à mão no SQL Editor do Supabase, sem Supabase CLI. Aplicar migração ou mexer no banco real só com autorização.
- **Edge Functions:** não editar `supabase/functions/*/index.ts` à mão. Mudar no núcleo ou no gerador, rodar `node --experimental-strip-types supabase/functions/gerar.mjs` e publicar pelo painel do Supabase.
- **E-mails:** editar `supabase/emails/gerar.py` e rodar o script, sem editar o HTML gerado.
- **Decisão nova:** criar `notas/decisoes/AAAA-MM-DD-assunto.md` (pedido, o que foi feito, decisões, o que depende de quem) e refletir aqui na seção 14.
- **Caminhos nas notas:** quando algo mudar de lugar no código, corrigir as notas e este arquivo.
- **Dados de saúde:** lembretes, títulos de agenda e notificações não devem conter dados de saúde (`notas/produto/integracoes.md`).

---

## 7. Padrões de código

Fonte: `notas/regras/organizacao-do-codigo.md` e `notas/regras/padroes-de-qualidade.md`. Resumo:

- Regra que não depende de tela vai para `pacotes/nucleo`, com teste ao lado (`arquivo.test.ts`). O `tsconfig` do núcleo não permite DOM nem React. Todo arquivo do núcleo começa com uma linha dizendo o que faz.
- Telas usam só `useAppData()` para dados. **Ninguém lê `localStorage` direto:** a leitura passa por `data/storage.ts`.
- Todo registro de paciente, consulta, dieta, modelo e alimento tem `ownerId`.
- Nome, CRN e telefone da nutricionista vêm do perfil (`useProfile`). `config/clinic.ts` e `config/site.ts` são só para a página pública.
- O texto de cada status sai de um mapa só: `components/patients/patientStatus.ts` e `components/admin/accounts.tsx`.
- Confirmar antes de apagar ou bloquear com `useConfirm()`, nunca com `window.confirm`.
- Ações de linha ficam em `RowMenu`. Ação indisponível aparece desabilitada, com o motivo.
- Imports: primeiro os pacotes, depois os arquivos do projeto, em ordem alfabética. Alias `@` → `apps/web/src`. Núcleo importado como `@nutri/nucleo/<arquivo>`.
- Comentários em português, curtos, explicando o porquê.
- **[Fato]** Nomes de identificadores misturam inglês (componentes, tipos e páginas antigas: `PatientsPage`, `MealPlan`) e português (módulos novos e banco: `nuvem.ts`, `AguaScreen`, `notificacoes.ts`, tabelas `pacientes` e `consultas`). **[Recomendação]** Seguir o idioma já usado no módulo que está sendo editado.
- Cores e tema escuro: fundo escuro com texto branco é `bg-fill text-white`, que fica escuro nos dois temas. `bg-brand-700` vira rosa-claro no escuro, então só serve com `dark:text-canvas`. O `dark:` segue o atributo `data-theme` do `<html>` (`@custom-variant` em `index.css`).
- Acessibilidade: botões e links nativos, foco visível, foco preso em diálogos, Esc fecha, layout sem rolagem horizontal no celular.
- Todo link que abre o WhatsApp usa o logo `WhatsAppIcon` (`components/ui/WhatsAppIcon.tsx`, Simple Icons, licença CC0), nunca um balão genérico.
- Larguras: conferir cada tela em 412 px (celular), 768 px (tablet) e 1280 px (computador). Uma faixa que rola para o lado dentro de um `grid` precisa de `grid-cols-[minmax(0,1fr)]` no pai, senão empurra a tela para fora.
- Listas e formulários: cards que filtram, mensagens diferentes para "vazio" e "filtro sem resultado", o mesmo formulário para criar e editar, validação nativa com foco no primeiro erro.

---

## 8. Banco de dados e integrações

### Supabase (PostgreSQL)

Migrações em ordem, todas marcadas como aplicadas no projeto real segundo `supabase/LEIA-ME.md`:

| Migração | Conteúdo |
|---|---|
| `20261128000000_inicial` | `perfis` (papel admin, nutricionista ou paciente; situação), `pacientes` (ficha, com `dados jsonb`), `anotacoes_internas`, `convites`, `consultas` (sem sobreposição), `dietas`, `modelos_refeicao`, `alimentos`, `diario`, `configuracoes`, `registro` (auditoria sem conteúdo); funções `interno.meu_papel`, `sou_nutri`, `minha_ficha`; `criar_convite`, `aceitar_convite`, `definir_situacao_conta`; buckets `diario` (5 MB) e `exames` (15 MB) |
| `20261128120000_site_conectado` | E-mail no perfil, `enviar_pre_cadastro`, `excluir_conta`, `resumo_admin` |
| `20261128150000_registros_da_paciente` | `registros` (água, refeição, compras, ciclo, gestação, intestino) |
| `20261128170000_modulos` | Agenda (`horarios_ocupados`, `solicitar_consulta`, `minha_consulta`), `documentos`, `materiais`, `lancamentos` (financeiro), `dietas_versoes` + gatilho, `completar_perfil` |
| `20261128180000_uso_ia` | `uso_ia` (limite de 15 análises a cada 10 min por conta; sem políticas, só a função lê) |
| `20261128200000_mensagens` | `mensagens` (chat paciente ↔ nutricionista; o texto é imutável, só a marca de lida muda) |
| `20261128210000_permissoes_funcoes` | Permissões para o `service_role` usado pela função `analisar-prato` |
| `20261130230000_login_social` | Gatilho `ao_criar_conta` para Google e Apple; `aceitar_termos` |
| `20261201000000_finalizar_cadastro` | `finalizar_cadastro` (nome, CPF, celular e aceite no primeiro acesso) |

- **[Fato]** Há RLS em todas as tabelas:
  - a nutricionista vê e edita tudo;
  - a paciente lê só a própria ficha, as próprias consultas e a dieta **publicada**, e grava só os próprios registros;
  - o admin mexe em contas e configurações e **não** lê fichas clínicas.
  - As funções das regras ficam no schema `interno`, fora da API.
- **[Fato]** Testes de acesso: `supabase/testes/testes-de-acesso.sql`, rodado no SQL Editor. Último registro: 32 de 32 passando, em 28/11/2026. **[A confirmar]** Se foram rodados de novo depois das migrações de 30/11 e 01/12.
- **[Fato]** Contas iniciais em `supabase/contas-iniciais.sql` e `supabase/LEIA-ME.md`. As senhas não estão no repositório. Promover papel só pelo banco.

### Integrações

| Integração | Situação | Onde |
|---|---|---|
| WhatsApp por link (`wa.me`) | **[Fato]** Em uso: agendar, remarcar, contato | `pacotes/nucleo/src/whatsapp.ts` |
| Google Gemini (foto do prato) | **[Fato]** Implementado na Edge Function e no plugin local. **[A confirmar]** Se `GEMINI_API_KEY` já está configurada em produção | `supabase/functions/analisar-prato`, `apps/web/server/mealAnalysisPlugin.ts` |
| Google Places (avaliações) | **[Fato]** Em produção desde 30/11/2026 (nota 5,0, 5 avaliações). Faturamento em teste grátis até cerca de 28/02/2027 | `supabase/functions/avaliacoes`, `notas/produto/pagina-principal.md` |
| Login com Google (OAuth) | **[Fato]** No site, abre numa janela flutuante. No app, desde 22/12/2026, abre no navegador do celular (`@capacitor/browser`) e volta por `br.com.nutricarol.app://login` (intent-filter no `AndroidManifest.xml`; `ouvirRetornoDoApp` em `data/nuvem.ts`). **[A confirmar]** Se o endereço `br.com.nutricarol.app://login` foi cadastrado em Supabase → Authentication → URL Configuration → Redirect URLs. Sem isso, o login com Google no app não funciona. Ainda não foi testado com o banco ligado | `components/auth/SocialLogin.tsx` |
| Login com Apple | **[Fato]** Retirado em 01/12/2026 | `notas/decisoes/2026-11-30-login-com-google.md` |
| E-mail transacional (SMTP) | **[A confirmar]** Se o SMTP próprio (ex.: Resend) foi ligado. Os modelos estão prontos em `supabase/emails/` | — |
| Notificações locais (Android) | **[Fato]** Lembrete de água e aviso de consulta | `lib/notificacoes.ts` |
| Push pelo servidor (Firebase) | Não implementado | `apps/celular/LEIA-ME.md` |
| Tabelas de alimentos (TACO, IBGE, USDA, TBCA, Tucunduva) | Planejado. Depende de licenças e autorizações | `notas/decisoes/2026-11-28-tabelas-de-alimentos.md` |
| Google Agenda e Meet, WhatsApp Cloud API, Mercado Pago (Pix), Instagram | Planejado | `notas/produto/integracoes.md` |

---

## 9. Funcionalidades implementadas

Marcadas como **[Fato]** por existirem no código. "Testado" indica registro de teste nas notas. Não houve nova validação ponta a ponta nesta análise; só tipos e testes automatizados, ver a seção 12.

**Público**
- Página principal com seções, tema claro e escuro, WhatsApp, depoimentos ao vivo do Google com conteúdo fixo como reserva, e seção do app.
- Login, criar conta (sempre como paciente, vira pré-cadastro), esqueci a senha e nova senha, convite `/convite/:codigo`, pré-cadastro sem login, termos (`/termos`), privacidade (`/privacidade`), página de instalação do app (`/app`, `/app/android`, `/app/iphone`).
- Login com Google numa janela flutuante, com "Finalize seu cadastro" no primeiro acesso.
- Melhorias no login, em 22/12/2026, testadas no navegador e no emulador no modo de teste:
  - a tela cabe no celular sem rolar;
  - "Manter conectado" vem marcado por padrão. Desmarcado, a sessão fica só na aba ou na abertura do app (`sessionStorage`). Ver `data/storage.ts`, `sessaoDoSupabase`, e, no modo de teste, 30 dias contra 12 h;
  - o Voltar volta para a tela anterior e, sem ela, vai para o destino padrão. No app, o Voltar não aparece no login aberto direto (`components/ui/BackButton.tsx`);
  - termos e privacidade abrem em janela no login, no cadastro e no "Finalize seu cadastro" (`components/legal/LegalModal.tsx`). As páginas `/termos` e `/privacidade` continuam existindo;
  - no app, "Agende uma consulta" abre o WhatsApp.

**Nutricionista** (`/painel`, `/pacientes`, `/diario`, `/mensagens`, `/calendario`, `/dietas`, `/planos`, `/materiais`, `/financeiro`, `/perfil`)
- Pacientes: lista com cards que filtram, cadastro presencial, ficha com abas do prontuário (cadastro, antropometria, bioimpedância, mapa metabólico, exames, intestino, mulher, evolução, diário, registros do app, respostas do questionário, plano, financeiro), anotações internas, convite de acesso.
- Ficha (desde 22/12/2026): as abas ficam em três grupos (Ficha, Avaliação, Acompanhamento); no celular viram uma lista de escolha. Aparece "Salvo às HH:mm" a cada mudança, porque o prontuário grava sozinho. No celular, a barra de baixo tem Início, Pacientes, Chat, Agenda e "Mais" (folha com o resto do menu, o perfil e Sair).
- Painel no celular (22/12/2026, conferido em 411, 768 e 1280 px): o topo mostra só o nome, o selo de teste e o tema (perfil e Sair ficam no "Mais"); os cartões de número ficam mais compactos e escondem o ícone quando estreitos; os filtros de Pacientes cabem numa linha; em Exames e Antropometria a referência vai embaixo do nome até telas largas, para as colunas de valores caberem; a data dos cards do Diário quebra a linha em vez de cortar.
- Agenda com disponibilidade (`/calendario/horarios`), pedidos da paciente e bloqueio de conflito no banco.
- Agenda (desde 22/12/2026): feriados nacionais fechados por padrão (`pacotes/nucleo/src/feriados.ts`; opção "Fechar nos feriados nacionais" em Horários, salva como `abrirFeriados` na configuração `agenda`, sem migração). O calendário marca feriados e dias fechados e tem visão por semana (lista por dia; 7 colunas só em tela muito larga). O servidor não confere feriado: se um pedido chegar num feriado, a nutricionista recusa.
- Dietas e modelos: editor, busca de alimentos, histórico de versões, impressão e PDF. A dieta é **texto livre, sem cálculo de calorias**.
- Diário das pacientes com fotos, análise de IA e retorno (comentário) por refeição.
- Mensagens (chat) com a paciente.
- Materiais (para todas ou para uma paciente), documentos e exames com arquivo.
- Financeiro: lançamentos, parcelas, baixa e recibo (`/impressao/recibo/:id`).

- Gestantes e tentantes (desde 22/12/2026, testado no navegador nos dois lados, em 411, 768 e 1280 px): selo "Gestante · Xs Yd · Nº tri", "Tentando engravidar" ou "Amamentando" no topo da ficha; na gestante, o card de IMC vira "Ganho na gestação"; a aba Mulher abre com datação (ultrassom antes da DUM), parto previsto, IMC pré-gestacional, ganho de peso com a faixa do Ministério da Saúde e lembretes; Antropometria avisa que a bioimpedância não é indicada. Seções novas no prontuário: "Gestação atual" e "Pós-parto e amamentação"; a antiga "Gestação" virou "Histórico obstétrico". Regras em `pacotes/nucleo/src/gestacao.ts`; tela em `components/prontuario/Gestacao.tsx`. Detalhes em `notas/decisoes/2026-12-22-gestantes-e-tentantes.md`.

**Paciente** (`/minha-area`, abas Início, Plano, Diário, Água e Mais)
- Diário (desde 22/12/2026, testado no navegador e no emulador no modo de teste): tocar na aba Diário, que é o botão de câmera no centro da barra, abre uma folha com Tirar foto, Galeria ou Escrever sem foto. A foto abre em tela cheia para escolher a refeição, escrever como foi, calcular com IA e salvar (`components/diary/NovaRefeicao.tsx`). O passo aberto fica no endereço (`registrar=1` e `nova=1`), então o Voltar do celular fecha a tela. A folha e a tela da foto são `<dialog>` nativos (foco preso, Esc fecha), cada um com os próprios campos de arquivo. Os registros ficam agrupados por dia. A análise com IA nessa tela não foi testada, por estar desligada no modo de teste.
- Ciclo e gestação (22/12/2026): na gestação, semanas, trimestre, parto previsto e sintomas próprios (enjoo, azia, prisão de ventre...); fora dela, o cartão "Seu ciclo" com a duração média pelos dias marcados como menstruada. Sem janela fértil, de propósito. O questionário de pré-cadastro ganhou "Estou grávida" e a DUM.
- Plano do dia com "marcar como feita", diário com foto e análise de IA, água com meta, histórico e lembretes, evolução, lista de compras, consultas (pedir, confirmar, cancelar), ciclo e gestação, intestino, materiais, chat, contato, perfil, completar perfil.
- Melhorias de 22/12/2026, testadas no navegador no modo de teste, em 412, 768 e 1280 px e no tema escuro:
  - Intestino: escala de Bristol com as figuras e a descrição de cada tipo;
  - Lista de compras: "Adicionar itens do meu plano" separa os ingredientes da dieta (`pacotes/nucleo/src/compras.ts`), e tocar no item permite editar o nome;
  - Consultas: "Próximo encontro" e "Depois"; para pedir horário, escolhe-se o dia numa fileira e depois o horário;
  - Contato: chat vazio compacto, com sugestões de mensagem, e o WhatsApp com o logo;
  - Evolução: gráfico de peso, gordura ou massa magra; idade metabólica com texto neutro ("2 anos acima da idade real");
  - telas vazias com ícone e frase (componente `Vazio` em `components/paciente/shared.tsx`); copo de água acompanha o tema escuro.

**Admin** (`/admin`)
- Visão geral (`resumo_admin`), usuários (bloquear, desbloquear, excluir, enviar link de nova senha), aparência (paletas Rosé, Sálvia, Lavanda e Terracota), sistema (verificações e chaves de API locais) e configurações.
- Menu do admin com os mesmos nomes no computador e no celular ("Sistema e APIs", "Configurações"). Os dados de exemplo trazem materiais e lançamentos do financeiro.

**App e PWA**
- PWA instalável com uso offline na versão publicada.
- App Android "Deméter App" (`br.com.nutricarol.app`), com aviso de versão nova pelas Releases do GitHub a cada 6 h, impressão e PDF nativos, e notificações locais.

---

## 10. Funcionalidades planejadas

Planos registrados nas notas; nenhum está implementado.

- Cálculo nutricional da dieta com tabelas de alimentos, na ordem: TACO + IBGE, depois IBGE composição, USDA, e por fim TBCA e Tucunduva, só com licença.
- Push pelo servidor (Firebase + `@capacitor/push-notifications` + função no Supabase).
- Google Agenda e Meet, WhatsApp Cloud API (lembretes), Mercado Pago (Pix), Instagram profissional.
- Receitas, desafios e teleconsulta (citados como fora do escopo por ora em `2026-11-28-app-da-paciente.md`).
- Aparência e paleta salvas no servidor (hoje valem por navegador).
- **Plataforma SaaS multi-nutricionista:** adiada para bem mais à frente (decisão de 22/12/2026). Quando voltar, a ideia é reaproveitar as funções existentes. Veja as seções 1 e 15.
- **[Fato]** Decidido **não** publicar nas lojas (01/12/2026). O Android usa APK pela página `/app/android`, e o iPhone usa o PWA.

---

## 11. Segurança e privacidade

- **[Fato]** O repositório é **público**. Nunca versionar chave, senha real, `service_role`, senha do banco ou dado real de paciente.
- **[Fato]** A chave publishable/anon do Supabase é pública por design: quem protege os dados é o RLS. A chave secret/service_role só fica nos segredos das Edge Functions.
- **[Fato]** As chaves de IA e do Places ficam nos segredos do Supabase em produção, e em `.env.local` no desenvolvimento. A rota `/api/chaves` só aceita pedidos do próprio computador e nunca devolve a chave inteira.
- **[Fato]** Fotos do diário e exames ficam em buckets privados, abertos por links temporários de 1 hora. A tabela `registro` audita quem mudou o quê, sem o conteúdo.
- **[Fato]** A análise por IA tem limite por conta (`uso_ia`) e respeita o liga/desliga nas configurações. Os logs não incluem chave nem foto.
- **[Fato]** O modo de teste guarda contas com senhas em texto puro no localStorage. As senhas de teste ficam fixas em `apps/web/src/data/accounts.ts`, são fictícias e estão documentadas como públicas. Isso só vale sem o Supabase.
- **LGPD, pendências registradas nas notas:**
  - a foto da refeição sai do Brasil (Gemini);
  - no plano gratuito do Gemini, o Google pode usar o conteúdo enviado, então o certo para produção é ativar a cobrança;
  - termos e política de privacidade são rascunhos e precisam de revisão da Carolyne e, de preferência, de advogado. Ao mudar os termos, trocar `TERMOS_VERSAO` em `data/nuvem.ts`.
- **[Fato]** Plano Free do Supabase: sem backup diário e com pausa por inatividade. A recomendação nas notas é o plano Pro com pacientes reais.
- **[A confirmar]** Se já há pacientes reais usando o sistema em produção.
- **[A confirmar]** Regras do CRN9/CFN sobre depoimentos e exibição do CRN na divulgação (`notas/produto/pagina-principal.md`).

---

## 12. Estratégia de testes

- **[Fato]** Testes unitários (Vitest), ao lado do arquivo testado:
  - `pacotes/nucleo/src/*.test.ts`: 10 arquivos, 74 testes;
  - `apps/web/src/data/storage.test.ts` e `apps/web/src/lib/notificacoes.test.ts`: 2 arquivos, 8 testes.
- **[Fato]** Em 22/12/2026, `npm run verificar` passou sem erros e `npm test` passou com **71 de 71 testes**.
- **[Fato]** Depois de gestantes e tentantes (22/12/2026), `npm run verificar` passou e `npm test` passou com **88 de 88 testes** (80 do núcleo, em 11 arquivos, e 8 do site).
- **[Fato]** Depois das melhorias da auditoria (22/12/2026), `npm run verificar` passou e `npm test` passou com **82 de 82 testes** (74 do núcleo e 8 do site).
- **[Fato]** Testes de acesso do banco (RLS): `supabase/testes/testes-de-acesso.sql`, rodados à mão. Terminam com erro de propósito para desfazer tudo e mostram "RESULTADO: N de N".
- **[Fato]** A CI (`verificar.yml`) roda tipos, testes e build em todo push e em todo PR.
- **[Fato]** Não há testes de componentes React, testes ponta a ponta (Playwright ou Cypress) nem testes do app Android. Os testes `ExampleUnitTest` e `ExampleInstrumentedTest` são os gerados pelo Capacitor.
- **Regra:** a lógica nova no núcleo vem com teste, e a validação manual segue a lista "Antes de dar por concluído" da seção 6.
- **[Recomendação]** Avaliar testes E2E dos fluxos críticos (login, convite, agenda, dieta publicada) antes da evolução para SaaS. É uma decisão que depende do responsável.

---

## 13. Fluxo de versionamento e implantação

- **[Fato]** Branches:
  - `main`: publica o site e gera o APK;
  - `miguel`: trabalho do Miguel;
  - `carol`: trabalho da Carol;
  - `nutricarolynepereira-patch-1`: branch antiga de uma edição pelo GitHub, já incorporada pelo PR #4.
  - **[A confirmar]** Se a branch `nutricarolynepereira-patch-1` pode ser apagada.
- **[Fato]** Fluxo: commit na branch pessoal → push → PR para a `main` → a CI verifica → merge. O merge publica o site (`pages.yml`) e gera o APK (`app-android.yml`).
- **[Fato]** Banco e Edge Functions **não** são implantados pela CI: migrações pelo SQL Editor e funções pelo painel do Supabase, ambos manuais.
- **[Fato]** Fim de linha LF no repositório. Os scripts `.cmd`, `.bat` e `.ps1` usam CRLF (`.gitattributes`).
- Mensagens de commit: em português, descrevendo o efeito ("Área da paciente: ..."), conforme o histórico. Nada de trailers ou rodapés de IA (regra 2).

---

## 14. Decisões técnicas

Cada decisão tem nota própria em `notas/decisoes/`. Resumo:

| Data | Decisão | Nota |
|---|---|---|
| 27/11/2026 | Monorepo com `apps/web`, `pacotes/nucleo` e `notas`; PWA; sessão de 12 h | `2026-11-27-plataforma.md` |
| 27/11/2026 | Voltar a ser de uma nutricionista só (mantendo `ownerId`) | `2026-11-27-uma-nutricionista.md` |
| 27/11/2026 | Repaginada visual dos painéis | `2026-11-27-visual-dos-paineis.md` |
| 27/11/2026 | Diário com foto e IA; Instagram só por galeria ou compartilhar | `2026-11-27-diario-e-ia.md` |
| 28/11/2026 | Supabase no lugar de servidor próprio; convite por código; admin não lê fichas; ficha em `jsonb` | `2026-11-28-supabase.md` |
| 28/11/2026 | Site ligado ao Supabase com modo de teste como fallback | `2026-11-28-site-conectado.md` |
| 28/11/2026 | Área da paciente em formato de app; app Android com Capacitor | `2026-11-28-app-da-paciente.md` |
| 28/11/2026 | Agenda, arquivos, materiais, financeiro; pedido à IA no núcleo; limite de IA no banco | `2026-11-28-modulos-e-servidor.md` |
| 28/11/2026 | IA trocada de OpenAI para Gemini | `2026-11-28-ia-gemini.md` |
| 28/11/2026 | Tabelas de alimentos e licenças | `2026-11-28-tabelas-de-alimentos.md` |
| 28/11/2026 | Organização GitHub `nutricarolyne`, tudo no plano grátis | `2026-11-28-github.md` |
| 28/11/2026 | Domínio próprio `nutricarolynepereira.com.br` (`BASE_PATH=/`) | commit "Site no domínio próprio" e `pages.yml`. Sem nota própria |
| 30/11 e 01/12/2026 | Login com Google; Apple retirado | `2026-11-30-login-com-google.md` |
| 01/12/2026 | Não publicar nas lojas; APK por Releases | `apps/celular/LEIA-ME.md` |
| 22/12/2026 | Criação deste `CLAUDE.md` como fonte central de contexto e das regras permanentes da seção 0 | este arquivo |
| 22/12/2026 | Foco no projeto da Carolyne (uma nutricionista). SaaS adiado para bem mais à frente, reaproveitando as funções; sem mudanças de arquitetura para o SaaS por ora | seção 1 deste arquivo |
| 22/12/2026 | Login com Google também no app, pelo navegador do celular e com volta por link próprio (`@capacitor/browser` + `@capacitor/app`), autorizado pelo Miguel. "Manter conectado" escolhe onde a sessão fica guardada | seções 8 e 9 deste arquivo |
| 22/12/2026 | Gestantes e tentantes: momento da paciente, datação pelo ultrassom, faixa de ganho de peso (Kac 2021 / Caderneta da Gestante 2022), seções novas no prontuário e "Estou grávida" no questionário. Pedido pelo Miguel | `2026-12-22-gestantes-e-tentantes.md` |
| 22/12/2026 | Melhorias da auditoria de uso (`notas/auditoria-2026-12-22.md`): feriados fora da agenda, lista de compras com ingredientes, abas da ficha agrupadas, barra do celular da nutricionista com "Mais", logo do WhatsApp. Pedido pelo Miguel ("pode fazer tudo") | `notas/auditoria-2026-12-22.md` |

---

## 15. Pendências e débitos técnicos

### Débitos técnicos identificados nesta análise

- **D1. Banco não é multi-inquilino (bloqueia o SaaS). [Fato]** Desde 22/12/2026, não é prioridade: o foco é a Carolyne e o SaaS ficou para bem mais à frente. Fica registrado para quando o assunto voltar.
  - As tabelas (`pacientes`, `consultas`, `dietas`...) não têm coluna de nutricionista dona, e as políticas usam `interno.sou_nutri()`. Assim, **qualquer conta com papel nutricionista vê e edita todos os dados**.
  - O `ownerId` existe só no formato do site e é preenchido com a nutricionista atual em `nuvem.ts`.
  - O SaaS exige modelagem de inquilino, RLS por inquilino, cobrança e onboarding. É decisão arquitetural (regra 9).
- **D2. Endereço do site inconsistente. [Fato]**
  - `pages.yml` publica em domínio próprio (`/`).
  - `README.md`, `notas/acessos-de-teste.md`, `notas/decisoes/2026-11-28-github.md`, `2026-11-28-site-conectado.md` e os comentários em `vite.config.ts`, `main.tsx`, `lib/asset.ts` e `public/sw.js` ainda falam em `nutricarolyne.github.io/sitenutric/`.
- **D3. Notas desatualizadas. [Fato]**
  - `notas/regras/padroes-de-qualidade.md` diz que "o projeto ainda não usa git".
  - `organizacao-do-codigo.md` diz que `apps/celular` "só tem o plano" e cita `apps/servidor`.
  - Caminhos apontam para `C:\Users\migue\Documents\...`, mas o usuário atual deste computador é `Miguel`. **[A confirmar]** Onde ficam hoje as pastas `Carol-capturas` e `Carol-backups`.
  - `notas/produto/pagina-principal.md` ainda diz que Google e Apple são "em breve".
  - `notas/auditoria-2026-11-28.md` é anterior ao Supabase e não reflete o estado atual.
- **D4. `localStorage` fora de `storage.ts`. [Fato]** `lib/notificacoes.ts`, `lib/atualizacao.ts` e `components/admin/systemChecks.ts` usam `localStorage` direto, contrariando a regra do código (seção 7). São dados técnicos do aparelho, então pode ser exceção intencional. **[A confirmar]**
- **D5. Chat sem nota de decisão. [Fato]** O módulo de mensagens (`20261128200000_mensagens.sql`, `components/chat`, `/mensagens`) não tem nota em `notas/decisoes/`.
- **D6. Ficha em `jsonb`. [Fato]** Boa parte do prontuário fica em `pacientes.dados` (jsonb), sem validação no banco. Isso dificulta consultas, relatórios e migrações futuras (decisão registrada em `2026-11-28-supabase.md`).
- **D7. Arquivos grandes. [Fato]** `components/paciente/SubScreens.tsx` (848 linhas), `data/nuvem.ts` (697), `data/store.tsx` (656) e `pages/PresentialRegistrationPage.tsx` (595). **[Recomendação]** Dividir quando forem alterados.
- **D8. Sem staging. [Fato]** Desenvolvimento local com `.env.local` e produção usam o mesmo projeto Supabase.
- **D9. Implantação manual de banco e funções. [Fato]** Sem Supabase CLI nem migração automatizada. Há risco de o banco real divergir das migrações versionadas.
- **D10. Testes do app Android. [Fato]** Só os exemplos gerados pelo Capacitor (pacote `com.getcapacitor.myapp`).
- **D11. Crédito de terceiro. [Fato]** O rodapé da página principal tem crédito ao Skiper UI ("Efeitos do menu: Skiper UI"), exigido pela licença gratuita desse componente. Não tem relação com a regra 1, que trata só do Claude.
- **D12. Commits antigos com autor "Claude". [Fato]** O histórico tem commits de 28/11/2026 com autor `Claude`, anteriores à regra 2. Reescrever o histórico publicado exige autorização expressa e afeta todos os clones. **[A confirmar]** Se o responsável quer reescrever ou apenas manter a regra daqui em diante.

### Pendências de negócio e configuração (das notas)

- **[A confirmar]** SMTP próprio no Supabase. Sem ele, a confirmação por e-mail não chega às pacientes, e o caminho seguro é o convite.
- **[A confirmar]** `GEMINI_API_KEY` em produção e cobrança do Gemini ativa.
- Revisão jurídica de termos e privacidade (LGPD), e revisão da Carolyne.
- Plano Pro do Supabase quando houver pacientes reais.
- Licenças das tabelas de alimentos (NEPA/TACO, TBCA, Tucunduva) e definição de prioridade entre elas.
- Revisão dos textos da página principal, foto em melhor resolução, atendimento presencial ou online, convênio, valores.
- Faixas de bioimpedância a confirmar pela Carolyne.
- **[A confirmar]** Pela Carolyne: faixa de ganho de peso na gestação (hoje Kac 2021 / MS 2022), texto dos lembretes de gestante e tentante, e perguntas a mais no questionário para gestantes (`2026-12-22-gestantes-e-tentantes.md`).
- Faturamento do Google Places após o teste grátis (cerca de 28/02/2027).
- Segredos de assinatura do APK (`ANDROID_KEYSTORE_*`) no GitHub. **[A confirmar]** Se já foram configurados.
- Padrões de qualidade ainda não aplicados em todas as telas: menu de linha no prontuário, Dietas e Modelos; resumo antes de enviar no Criar conta e no pré-cadastro (`padroes-de-qualidade.md`, 27/11/2026). **[A confirmar]** Se continuam pendentes.

---

## 16. Histórico de alterações relevantes

Resumo do `git log`. Os detalhes estão nas notas de decisão.

| Data | Alteração |
|---|---|
| 27/11/2026 | Protótipo local (antes do Git): monorepo, PWA, diário com IA, repaginada visual, volta para uma nutricionista |
| 28/11/2026 | Repositório criado (PR #1 em diante). Supabase com estrutura, RLS e testes; site conectado (login, convite, esqueci a senha); área da paciente em formato de app; app Android com Capacitor e APK pela CI; agenda com pedidos, exames com arquivo, materiais, financeiro, histórico de dietas, retorno no diário; Edge Functions; hidratação, lembretes e notificações; chat; IA trocada para Gemini; domínio próprio |
| 30/11/2026 | E-mails no domínio próprio; avaliações do Google ao vivo; login com Google em janela flutuante; termos, privacidade e "Finalize seu cadastro"; Apple retirado; app renomeado para **Deméter App**; impressão e PDF da dieta no Android (PR #26, último merge na `main`) |
| 22/12/2026 | Branch `miguel` atualizada com a `main` (fast-forward). Criado este `CLAUDE.md`. Definida a direção: foco na Carolyne, SaaS bem mais à frente. Ambiente Android instalado no PC. Tela de login melhorada: sem rolagem, Manter conectado, Voltar, termos em janela e Google no app. Área da paciente: barras do celular nas cores do tema, Diário com câmera e pré-visualização, e tema escuro corrigido (as classes `dark:` passaram a seguir o botão de sol e lua, e não o tema do celular; botões com texto branco usam `bg-fill`) | Melhorias da auditoria de uso em todas as áreas, conferidas em três larguras (ver seção 9 e a nota da auditoria).

> Ao registrar uma nova entrada aqui, inclua a data, o que mudou e o motivo, e, se for o caso, a nota de decisão correspondente.
