# Organização do código

## Linguagem

TypeScript em tudo: site, núcleo e, depois, servidor e app de celular. Assim as regras ficam escritas uma vez só e todas as partes usam o mesmo código.

## Pastas

| Pasta | O que tem | Pode usar |
|---|---|---|
| `apps/web` | Site público, painel da nutricionista, área da paciente e admin (React + Vite + Tailwind) | navegador, React e o núcleo |
| `apps/celular` | App das lojas (Capacitor), quando chegar a hora. Hoje só tem o plano em `LEIA-ME.md` | — |
| `apps/servidor` | API e banco de dados. Ainda não existe: depende da escolha do servidor | o núcleo |
| `pacotes/nucleo` | Regras e tipos compartilhados: CPF, datas, regras clínicas, bioimpedância, questionário, agenda | só TypeScript puro. Sem React e sem navegador (o `tsconfig` não deixa) |
| `notas` | Anotações, regras e decisões. Nada de código | — |

Imagens de teste ficam fora do projeto, em `C:\Users\migue\Documents\Carol-capturas`. Backups em `C:\Users\migue\Documents\Carol-backups`.

## Dentro de `apps/web/src`

| Pasta | O que vai lá |
|---|---|
| `pages/` | Uma tela por arquivo. `pages/admin/` para as telas do admin |
| `components/` | Pedaços de tela, separados por assunto (`patients`, `plans`, `prontuario`...). `ui/` são as peças genéricas: botão, card, janela, menu de linha, confirmação |
| `data/` | Dados: `storage.ts` é a camada única que lê e grava no navegador e confere o que leu; `store.tsx` tem as ações; `auth.tsx` a sessão; `profile.ts` o perfil da nutricionista; o resto são dados de exemplo |
| `config/` | Textos e opções do site (página principal, menu, paletas) |
| `lib/` | Ajudas que dependem do navegador ou do React (tema, aparência, classes) |

## Regras do código

- Regra que não depende de tela vai para `pacotes/nucleo`, com teste ao lado (`arquivo.test.ts`).
- Todo arquivo do núcleo começa com uma linha dizendo o que faz.
- Telas usam só `useAppData()` para dados. Ninguém lê `localStorage` direto: passa por `data/storage.ts`.
- Registro de paciente, consulta, dieta, modelo e alimento tem `ownerId`, a conta da nutricionista dona. No painel, `NutritionistData` entrega só os registros dela.
- Nome, CRN e telefone da nutricionista vêm do perfil (`useProfile`), não de arquivo fixo. `config/clinic.ts` e `config/site.ts` ficam só para a página pública da Carolyne.
- Texto de situação (status) sai de um mapa só por assunto: `components/patients/patientStatus.ts` e `components/admin/accounts.tsx`.
- Confirmar antes de apagar ou bloquear com `useConfirm()`, nunca `window.confirm`.
- Ações de uma linha de lista ficam em `RowMenu`; ação indisponível aparece desabilitada com o motivo.
- Imports: primeiro os pacotes, depois os arquivos do projeto, em ordem alfabética.
- Comentários em português, curtos, explicando o porquê.
- Arquivo da pasta `public` (logo, fotos, ícones) entra pelo `asset('/marca/logo.png')` de `lib/asset.ts`, nunca com o caminho fixo começando em `/`. No GitHub Pages o site fica em `/sitenutric/`, e o caminho fixo quebra.

## GitHub

Repositório: `nutricarolyne/sitenutric`, na organização `nutricarolyne` (Carolyne e Miguel são donos). Materiais brutos e privados (fotos originais, documentos, textos da cliente) ficam no repositório privado `nutricarolyne/sitenutric-arquivos`, nunca aqui. A `main` é a principal e publica o site no GitHub Pages; `miguel` e `carol` são as branches de trabalho, que entram na `main` por Pull Request. Os workflows ficam em `.github/workflows`.

## Comandos (na pasta do projeto)

| Comando | O que faz |
|---|---|
| `npm install` | Instala tudo (site e núcleo de uma vez) |
| `npm run dev` | Abre o site em `http://localhost:5173` |
| `npm test` | Roda os testes do núcleo e do site |
| `npm run verificar` | Confere os tipos (TypeScript) de todas as partes |
| `npm run build` | Gera a versão publicada em `apps/web/dist` |

Chaves de API ficam em `apps/web/.env.local`, nunca no código nem na conversa. Salve pelo admin (Funções e APIs → Chaves de API), aberto em `http://localhost:5173`. A rota `/api/chaves` (`apps/web/server/apiKeysPlugin.ts`) só aceita pedidos deste computador e nunca devolve a chave inteira. Para liberar uma chave nova na tela, acrescente o nome dela em `API_KEYS` nesse arquivo.

Rotas do servidor de desenvolvimento (`apps/web/server`), que vão para o servidor de verdade quando ele existir:

| Rota | Arquivo | Quem usa |
|---|---|---|
| `/api/avaliacoes` | `googleReviewsPlugin.ts` | Página principal |
| `/api/chaves` | `apiKeysPlugin.ts` | Admin, só neste computador |
| `/api/ia/status` e `/api/analisar-prato` | `mealAnalysisPlugin.ts` | Diário da paciente (com limite de pedidos por endereço) |

Para testar a análise sem gastar, aponte o servidor para uma imitação local da OpenAI com a variável `OPENAI_BASE_URL`.
