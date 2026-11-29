# Supabase

Banco de dados, login e arquivos privados do site. Projeto `nutricarolynepereira`, região **São Paulo (sa-east-1)**, plano Free.

## Pastas

| Pasta | O que tem |
|---|---|
| `migrations/` | A estrutura do banco, em ordem de data. Já aplicada no projeto. |
| `testes/` | Testes das regras de acesso. Rodam sem deixar nada gravado. |
| `emails/` | Modelos dos e-mails do login com a identidade da Carolyne. |
| `functions/` | Funções do servidor (Edge Functions): `analisar-prato` (IA da foto) e `avaliacoes` (Google). Geradas por `functions/gerar.mjs`. |
| `contas-iniciais.sql` | Papéis das contas da Carolyne, do admin e da Ana demo, e a ficha demo. |

## O que a estrutura faz

- **Contas e fichas separadas.** A ficha (`pacientes`) existe sem login. A paciente cadastrada no consultório ganha acesso por **convite**: a nutricionista gera um código de uso único (vale 7 dias) e manda o link. Ao usar o código já logada, a conta dela vira a dona daquela ficha, sem criar outra.
- **Quem se cadastra pelo site** entra como paciente, com uma ficha de pré-cadastro. Ninguém vira nutricionista ou admin pelo cadastro: só o banco promove (veja abaixo).
- **Regras de acesso (RLS) em todas as tabelas.**
  - A nutricionista vê e edita tudo.
  - A paciente só lê a própria ficha, as próprias consultas e só a dieta **publicada** (rascunhos não aparecem). No diário, só registra e apaga os próprios registros.
  - O admin técnico mexe em contas e configurações, mas **não lê fichas clínicas**.
- **Anotações internas** da nutricionista ficam numa tabela à parte, que a paciente nunca recebe.
- **Agenda sem conflito:** o banco recusa dois horários sobrepostos, mesmo se duas pessoas marcarem ao mesmo tempo. Consulta cancelada libera o horário.
- **Uma dieta em uso por paciente.**
- **Bloquear** uma conta corta o acesso na hora e não apaga ficha nem histórico.
- **Arquivos privados:** fotos do diário (bucket `diario`, até 5 MB) e exames (bucket `exames`, até 15 MB). Caminho = `<id da ficha>/<arquivo>`. Cada paciente só envia e abre na própria pasta.
- **Registros da paciente no app** (`registros`): água, refeições feitas, lista de compras, ciclo, gestação e intestino. Ela grava e apaga só os dela; a nutricionista lê todos.
- **Registro de alterações** (`registro`): quem mudou o quê e quando, sem o conteúdo.
- As funções usadas pelas regras ficam no schema `interno`, fora da API.

## Testes

Abra `testes/testes-de-acesso.sql`, cole no **SQL Editor** do Supabase e clique em **Run**. O resultado aparece como mensagem de erro "RESULTADO: 32 de 32 testes passaram": é assim que tudo é desfeito no fim, sem deixar conta, ficha ou arquivo de teste. Se aparecer "FALHOU", a mensagem diz qual regra quebrou.

Rodado em 28/11/2026 no projeto real: **32 de 32** (inclui registros da paciente, pré-cadastro, excluir conta, materiais, financeiro, documentos e histórico de dietas). Nada fica gravado.

## Contas iniciais (criadas em 28/11/2026)

| Conta | E-mail | Papel |
|---|---|---|
| Carolyne | carolynepereira.consultorio@gmail.com | nutricionista (CRN9 30224) |
| Admin | admin@nutri.com | admin |
| Ana Beatriz (demo) | ana.beatriz@teste.com | paciente, com ficha fictícia para testes |

As senhas foram definidas pelo Miguel no painel do Supabase e não ficam no repositório.

Como foi feito: as contas foram criadas em **Authentication → Users → Add user → Create new user** (com "Auto confirm user"). Depois `contas-iniciais.sql` foi rodado no **SQL Editor**: ele define o papel de cada conta e monta a ficha demo da Ana (medidas, exames, intestino, anotações internas e duas consultas). Pode rodar de novo sem duplicar nada.

Para promover outra conta depois:

```sql
update public.perfis set papel = 'admin' where id = (select id from auth.users where email = 'EMAIL');
```

## Avisos do Security Advisor que ficam

- `aceitar_convite`, `criar_convite`, `definir_situacao_conta`: precisam ser chamadas por quem está logado. Cada uma confere a permissão por dentro (testes 17 e 20).
- `rls_auto_enable`: função do próprio Supabase, criada pela opção "ligar RLS automaticamente".

## Chaves

- **URL e chave publishable/anon:** vão no site (`apps/web/.env.local`, `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`). São públicas por natureza; quem protege os dados são as regras acima.
- **Chave secret/service_role e senha do banco:** nunca no site, no GitHub ou no chat.

## Funções do servidor (publicadas em 28/11/2026)

| Função | Quem usa | Segredo que falta (Edge Functions → Secrets) |
|---|---|---|
| `analisar-prato` | Só conta logada e ativa. Limite de 15 análises a cada 10 minutos por conta (tabela `uso_ia`). Respeita o liga/desliga da IA nas configurações. | `GEMINI_API_KEY` (e, se quiser trocar o modelo, `GEMINI_MODEL`). Até 28/11/2026 era a OpenAI |
| `avaliacoes` | Página principal, sem login. | `GOOGLE_PLACES_API_KEY` |

As duas estão com "Verify JWT with legacy secret" **desligado**: a de análise confere o login por dentro, e a de avaliações é pública. Enquanto o segredo não existe, a análise aparece como "ainda não foi ativada" e a página mostra os depoimentos fixos.

Para atualizar: rode `node --experimental-strip-types supabase/functions/gerar.mjs`, abra a função no painel → Code, cole o `index.ts` novo e clique em Deploy.

## O que falta

- Login com Google e Apple (precisa das contas de desenvolvedor).
- Backup diário: só no plano Pro.

O site já usa o banco: veja `notas/decisoes/2026-11-28-site-conectado.md`.
