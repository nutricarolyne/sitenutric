# Agenda, arquivos, materiais, financeiro e funções do servidor (28/11/2026)

## O que entrou

- **Agenda com pedidos:** a paciente pede um horário livre pelo app (`solicitar_consulta`), a Carolyne aceita no painel e a paciente confirma ou cancela (`minha_consulta`). Dias, horário, antecedência e dias bloqueados ficam em Calendário → Horários (`configuracoes.agenda`).
- **Exames e documentos:** arquivo no bucket privado `exames`, com situação (enviado, visto) e link temporário para abrir.
- **Materiais:** a Carolyne publica para todas as pacientes ou para uma; a paciente vê em Mais → Materiais.
- **Financeiro:** lançamentos com parcelas, forma de pagamento, baixa e recibo para imprimir (`/impressao/recibo/:id`). Página do painel e aba na ficha da paciente.
- **Histórico da dieta:** o banco guarda uma versão a cada 10 minutos de edição ou quando muda a situação (`dietas_versoes`).
- **Retorno no diário:** a Carolyne comenta cada refeição; a paciente vê no Diário.
- **Completar perfil:** a paciente preenche nome preferido, nascimento e contato (`completar_perfil`).
- **IA da foto e avaliações do Google pelo Supabase:** as chaves ficam nos segredos das funções, nunca no site. No modo de teste no computador continuam as rotas `/api` do Vite.

## Decisões

- O pedido à IA (instrução e formato) mora no núcleo; `supabase/functions/gerar.mjs` copia para a função, para o site e o servidor nunca divergirem. A resposta é conferida no site pelo `parseMealAnalysis`, que soma os totais.
- Limite da IA por conta no banco (`uso_ia`), e não na memória da função, que reinicia a qualquer momento.
- Avaliações sem cache, como pede o Google.

## Testes

32 testes de acesso no banco real, 69 testes de código, e os fluxos de agenda, exames, materiais, financeiro e diário testados de ponta a ponta no navegador.
