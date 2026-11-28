# 27/11/2026: de site da Carolyne para plataforma

> **Atualização (27/11, noite):** o projeto voltou a ser de uma nutricionista só, a Carolyne. Veja `2026-11-27-uma-nutricionista.md`. O resto desta nota continua valendo (pastas, perfil, sessão, app de celular).

## Pedido

O projeto passa a ser um app para várias nutricionistas, cada uma ajustando o seu, com app de celular, código organizado e uma pasta só de anotações.

## O que foi feito

- **Pastas:** o site foi para `apps/web`, as regras para `pacotes/nucleo` e as anotações para `notas/`. A raiz liga tudo com os workspaces do npm. As versões das bibliotecas continuam as mesmas (o `package-lock.json` foi mantido). Backup antes da mudança: `Carol-backups/Carol_2026-11-27_16-20.zip`.
- **Várias nutricionistas:** cada registro tem dona (`ownerId`). Uma nutricionista não vê pacientes, consultas, dietas, modelos nem alimentos da outra, e não imprime dieta ou avaliação da outra pelo endereço. Tudo o que existia antes ficou com a Carolyne.
- **Perfil:** cada nutricionista edita em "Meu perfil" (cartão no fim do menu) o nome, como as pacientes a chamam, CRN e telefone. Isso aparece no painel, na assinatura das dietas e avaliações e no botão de WhatsApp da área da paciente.
- **Nutricionista padrão:** no admin, em Configurações. Recebe quem chega pela página principal, pelo pré-cadastro e pelo Criar conta. Hoje é a Carolyne.
- **Camada de dados:** `apps/web/src/data/storage.ts` lê e grava tudo, confere o que leu, descarta registro estragado e guarda uma cópia do texto se ele estiver corrompido.
- **Sessão:** vence em 12 horas e sair numa aba sai nas outras.
- **Celular:** o site virou app instalável (PWA), com ícones e funcionamento sem internet na versão publicada.
- **Padrão de qualidade:** confirmação própria no lugar da caixa do navegador (9 telas), menu de ações nas linhas do admin, cards que filtram as listas de pacientes e de usuários, mensagens diferentes para "lista vazia" e "filtro sem resultado", foco no campo com erro no Criar conta, aviso "Modo de teste" nos painéis e texto de status de paciente num lugar só.

## Decisões tomadas sem você (dá para mudar)

| Decisão | Por quê | Onde mudar |
|---|---|---|
| Sessão de 12 horas | Um dia de atendimento sem pedir login de novo | `SESSION_HOURS` em `apps/web/src/data/auth.tsx` |
| Nutricionista nova começa sem a lista de alimentos e sem os modelos da Carolyne | O material veio do plano em Word dela; copiar para outras precisaria da autorização dela | `apps/web/src/data/store.tsx` |
| "Restaurar dados de exemplo" saiu do menu do painel e ficou só no admin | Com várias nutricionistas, uma apagaria os dados de todas | Admin → Configurações |
| Página principal, login e pré-cadastro continuam com a identidade da Carolyne | Ainda não existe nome nem marca da plataforma | `apps/web/src/config/` |

## O que depende de você

1. **Nome e marca da plataforma:** hoje login, admin e app instalado usam "Carolyne Pereira".
2. **Servidor:** Supabase (recomendado) ou servidor próprio em Node. Sem isso não há login real, Google e Apple, nem dados compartilhados entre computadores.
3. **Uso comercial e LGPD:** termos, política de privacidade e revisão jurídica antes de dados reais.
4. **Página pública de cada nutricionista:** que partes cada uma pode mudar (textos, foto, especialidades, cores) e o endereço (ex.: `/n/nome-da-nutricionista`).
5. **Modelo de atendimento:** se outras nutricionistas podem copiar o método da Carolyne (questionário, abas, plano base, alimentos) e se ela autoriza.
6. **App nas lojas:** identificador do app e contas de desenvolvedor no Google e na Apple.
7. **Git e GitHub:** se o projeto deve subir para um repositório privado.
