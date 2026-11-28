# Supabase

Banco de dados, login e arquivos privados do site. Projeto `nutricarolynepereira`, região **São Paulo (sa-east-1)**, plano Free.

## Pastas

| Pasta | O que tem |
|---|---|
| `migrations/` | A estrutura do banco, em ordem de data. Já aplicada no projeto. |
| `testes/` | Testes das regras de acesso. Rodam sem deixar nada gravado. |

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
- **Registro de alterações** (`registro`): quem mudou o quê e quando, sem o conteúdo.
- As funções usadas pelas regras ficam no schema `interno`, fora da API.

## Testes

Abra `testes/testes-de-acesso.sql`, cole no **SQL Editor** do Supabase e clique em **Run**. O resultado aparece como mensagem de erro "RESULTADO: 22 de 22 testes passaram": é assim que tudo é desfeito no fim, sem deixar conta, ficha ou arquivo de teste. Se aparecer "FALHOU", a mensagem diz qual regra quebrou.

Rodado em 28/11/2026 no projeto real: **22 de 22**. O banco ficou vazio depois.

## Primeiro acesso da Carolyne

Depois que ela criar a conta no site, rode no SQL Editor (trocando o e-mail):

```sql
update public.perfis set papel = 'nutricionista', nome = 'Carolyne Pereira', nome_curto = 'Carolyne', crn = 'CRN9 30224'
where id = (select id from auth.users where email = 'EMAIL-DA-CAROL');
```

E para o admin técnico: `update public.perfis set papel = 'admin' where id = (select id from auth.users where email = 'EMAIL-DO-ADMIN');`

## Avisos do Security Advisor que ficam

- `aceitar_convite`, `criar_convite`, `definir_situacao_conta`: precisam ser chamadas por quem está logado. Cada uma confere a permissão por dentro (testes 17 e 20).
- `rls_auto_enable`: função do próprio Supabase, criada pela opção "ligar RLS automaticamente".

## Chaves

- **URL e chave publishable/anon:** vão no site (`apps/web/.env.local`, `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`). São públicas por natureza; quem protege os dados são as regras acima.
- **Chave secret/service_role e senha do banco:** nunca no site, no GitHub ou no chat.

## O que falta (próxima etapa)

- Ligar as telas do site ao Supabase (hoje elas ainda usam os dados do navegador).
- E-mail próprio para confirmação de cadastro e recuperação de senha (o envio padrão do Supabase tem limite baixo).
- Login com Google e Apple (precisa das contas de desenvolvedor).
- Backup diário: só no plano Pro.
