# Entrar com Google — 30/11/2026

## Como funciona

- Botões "Entrar com Google" (login) e "Criar conta com Google" (criar conta), em `components/auth/SocialLogin.tsx`. No app (Capacitor) não aparecem: o Google bloqueia login dentro de WebView.
- O login abre numa janela flutuante, com o site aberto atrás. A janela volta para `/login?janela=1`, o Supabase passa a sessão para a aba do site (BroadcastChannel) e a janela fecha sozinha; erros vão para o site pelo canal `login-social`. Se o navegador bloquear a janela, o login abre na própria página.
- E-mail que já tem conta: o Supabase liga o Google à conta existente (vinculação automática por e-mail verificado).
- E-mail novo: o Supabase cria a conta; o gatilho `ao_criar_conta` (migração `20261130230000_login_social.sql`) pega o nome do Google e abre a ficha de pré-cadastro, como o "Criar conta" do site.
- Se "Pacientes podem criar conta" estiver desligado, o gatilho recusa a conta nova e o login mostra o aviso de cadastros fechados.
- No primeiro acesso, a conta sem aceite vê, por cima da área da paciente, a janela "Finalize seu cadastro" (`components/auth/FinishSignUpModal.tsx`): nome, CPF, celular, termos e novidades, salvos pela função `finalizar_cadastro` (migração `20261201000000_finalizar_cadastro.sql`). A janela não fecha antes de concluir; dá para sair da conta. Vale para qualquer paciente sem aceite registrado. Na ficha já em atendimento, só completa o que estiver vazio.
- Termos e condições em `/termos` (`pages/TermsPage.tsx`) e privacidade em `/privacidade`, com links no rodapé, no "Criar conta" e na janela de finalizar cadastro.

## Apple: decidido não usar (01/12/2026)

O login com Apple foi retirado do site e do app: exigiria a conta Apple Developer (paga, anual) e a renovação da chave a cada 6 meses. O gatilho do banco ainda reconhece o provedor `apple`, sem efeito enquanto ele estiver desligado no Supabase. Se um dia o app for para a App Store com login pelo Google, a Apple exige oferecer também o login pela Apple.

## Onde está configurado

- Google Cloud, conta da Carolyne, projeto "Avaliacoes do Google" (`civic-beaker-516400-c8`), Google Auth Platform, em produção:
  - Branding: "Carolyne Pereira Nutricionista", e-mail do consultório, página inicial e política de privacidade do site.
  - Cliente OAuth "Site Carolyne Pereira (Supabase)": origem `https://nutricarolynepereira.com.br`, redirecionamento `https://lhfqgnxidlbysyzzkxfk.supabase.co/auth/v1/callback`.
  - A chave secreta do cliente só fica no Supabase (Authentication → Sign In / Providers → Google).
- Escopos: só os básicos (e-mail, perfil). Sem logotipo na tela do Google, para não precisar de verificação.

## Termos e política de privacidade

`/termos` (`pages/TermsPage.tsx`) e `/privacidade` (`pages/PrivacyPage.tsx`) são rascunhos escritos a partir do que o site faz de fato. Falta a revisão da Carolyne (e, de preferência, de um advogado). Ao mudar os termos de forma importante, trocar `TERMOS_VERSAO` em `data/nuvem.ts`.
