# Acessos de teste

## Site publicado (com o banco)

Em https://nutricarolyne.github.io/sitenutric/login as contas são as do Supabase:

| Conta | E-mail | Depois de entrar |
|---|---|---|
| Carolyne (nutricionista) | carolynepereira.consultorio@gmail.com | Painel da nutricionista |
| Admin | admin@nutri.com | Painel de administração |
| Ana Beatriz (paciente demo, dados fictícios) | ana.beatriz@teste.com | Área da paciente |

As senhas foram criadas pelo Miguel no Supabase e não ficam anotadas aqui. Para trocar: "Esqueceu a senha?" no login, ou no Supabase em Authentication → Users → na conta → mudar a senha.

## Modo de teste (sem o banco)

Vale quando o site roda sem `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.

Contas fictícias, válidas apenas no modo de teste. Não use estas senhas em outro lugar. Na publicação, estas contas devem ser removidas.

Entre em `/login`.

| Conta | E-mail | Senha | Depois de entrar |
|---|---|---|---|
| Admin | `admin@teste.local` | `Admin#Teste2026` | Painel de administração (`/admin`) |
| Nutricionista | `carolyne@teste.local` | `Nutri#Teste2026` | Painel da nutricionista |
| Paciente Ana Beatriz (fictícia) | `ana.beatriz@teste.local` | `Paciente#Teste2026` | Área da paciente |

## Nutricionista

O site tem uma nutricionista só: a Carolyne. Não dá para criar outra conta de nutricionista pelo site. Em "Meu perfil" (cartão no fim do menu; no celular, o círculo com as iniciais) ela muda nome, como as pacientes a chamam, CRN e telefone.

A sessão vence em 12 horas. Sair numa aba sai nas outras.

## Diário e análise com IA

Na área da paciente, aba **Diário**: foto (câmera, galeria ou colar), refeição e observação. "Calcular nutrientes com IA" só funciona com a chave do Google Gemini salva no admin; sem ela, o botão aparece indisponível com o motivo. A nutricionista vê os registros na ficha, aba **Diário Alimentar**, e de todas as pacientes juntas em **Diário das pacientes**, no menu lateral: grade de fotos, clique para ver quem postou, quando, a descrição e a análise (setas passam de um para outro). O número ao lado do menu conta os registros novos desde a última visita e some ao abrir. Os registros de exemplo (pratos desenhados, sem análise) aparecem num navegador novo ou depois de Admin → Configurações → Restaurar exemplo. Detalhes e pendências em `decisoes/2026-11-27-diario-e-ia.md`.

## Criar conta

Em `/criar-conta` (link "Criar conta" no login) só pacientes criam conta. O cadastro pede nome, CPF, e-mail, senha e o aceite dos termos. O CPF é conferido pelos dígitos verificadores, e e-mail ou CPF repetidos não criam conta nova.

- A paciente nova entra como pré-cadastro da Carolyne e cai direto na área da paciente.
- O texto dos termos e condições ainda não existe; a janela mostra um aviso no lugar.

## Administração

O admin entra em `/admin`. O menu lateral (no celular, a barra de baixo) tem:

- **Visão geral:** pacientes cadastradas, pré-cadastros, pacientes com acesso, total de contas, as contas criadas pelo site e o resumo das verificações.
- **Usuários:** todas as contas, com busca e filtro por tipo. Dá para bloquear, desbloquear e excluir. Excluir o acesso de uma paciente não apaga a ficha dela. A conta do próprio admin não tem ações.
- **Aparência:** paleta de cores do site inteiro (Rosé, a do papel timbrado e padrão; Sálvia; Lavanda; Terracota) e o tema padrão (claro, escuro ou seguir o aparelho) para quem ainda não usou o botão de sol e lua. As paletas ficam em `apps/web/src/index.css`, com contraste conferido nos dois temas. A impressão continua clara. O logo é uma imagem e não muda de cor.
- **Funções e APIs:** no topo, **Chaves de API**: cole a chave e ela vai direto para `apps/web/.env.local`, valendo na hora. A tela mostra só os 4 últimos caracteres. Só funciona abrindo o site neste computador (`http://localhost:5173`); pela Radmin, pelo Wi-Fi ou vindo de outro site o servidor recusa. Embaixo, verifica ao abrir e no botão "Verificar de novo": avaliações do Google (`/api/avaliacoes`), internet, WhatsApp, os serviços que ainda não existem (servidor, Entrar com Google e Apple, e-mails, TACO), funções do sistema rodando com valores conhecidos (CPF, busca de alimentos, meta de água, datas) e os dados (armazenamento, fichas ligadas às contas, dietas e consultas, e se existe admin ativo).
- **Configurações:** ligar ou desligar o cadastro de pacientes e a análise de prato com IA; ver a nutricionista do site (fixa: a Carolyne); baixar uma cópia dos dados em JSON (inclui as senhas de teste); restaurar os dados de exemplo.

Conta recusada ou bloqueada não entra, e uma sessão já aberta dela termina. Nutricionista e paciente que tentam abrir `/admin` voltam para a própria área. No modo de teste, a aparência e as configurações valem só para o navegador onde foram feitas.

## Limites do modo de teste

- O login organiza as telas, mas não é seguro: contas e senhas ficam no navegador e podem ser lidas por quem usa aquele computador.
- Um acesso criado em um computador não existe nos outros. As três contas acima existem em todos.
- Não use dados reais nem envie estes acessos a pacientes até o servidor estar pronto.
