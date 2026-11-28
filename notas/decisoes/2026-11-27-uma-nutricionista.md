# 27/11/2026: uma nutricionista só

## Pedido

O projeto é para uma pessoa só. Tirar a opção "Sou nutricionista" do cadastro e das configurações e deixar o perfil da Carolyne como a nutricionista principal.

## O que mudou

- **Criar conta:** saiu a escolha entre paciente e nutricionista e saíram os campos de CRN e telefone. Quem cria conta pelo site é sempre paciente e entra como pré-cadastro da Carolyne.
- **Configurações do admin:** saíram "Nutricionistas podem criar conta", "Aprovar nutricionistas novas" e a escolha de "Nutricionista padrão". No lugar, uma linha fixa mostra a Carolyne como nutricionista do site.
- **Admin:** saiu a página Nutricionistas (aprovações). A visão geral agora mostra pacientes cadastradas, pré-cadastros, pacientes com acesso e total de contas.
- **Dados:** as três configurações saíram do tipo `SiteSettings`. Configurações antigas salvas no navegador são ignoradas sem erro, e há um teste para isso.

## O que ficou igual, de propósito

- Cada registro continua com dona (`ownerId`), sempre a Carolyne. Isso não aparece para ninguém e deixa a porta aberta se um dia voltar a ter mais nutricionistas.
- A tela "Cadastro em análise" e os botões de aprovar e recusar em Usuários continuam existindo, mas nenhum cadastro novo cai mais nelas.

## Onde mudar

| O quê | Onde |
|---|---|
| Conta e perfil de exemplo da Carolyne | `apps/web/src/data/accounts.ts` (`DEFAULT_NUTRITIONIST_ID`) |
| Tela de cadastro | `apps/web/src/pages/SignUpPage.tsx` |
| Configurações do admin | `apps/web/src/pages/admin/AdminSettingsPage.tsx` |

## O que depende de você

1. Os itens 1, 4 e 5 da nota da plataforma (marca da plataforma, página de cada nutricionista, método para outras nutricionistas) deixam de valer.
