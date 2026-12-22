# Auditoria de uso: 22/12/2026

Pedido do Miguel: entrar em cada conta, clicar em tudo, testar e avaliar o que pode melhorar, tanto no funcionamento quanto no visual, antes de seguir com as mudanças.

## Como foi testado

- **Onde:** no modo de teste (sem o banco de verdade), no navegador, em tamanho de computador e de celular (412 × 860), e no app Android no emulador.
- **Contas:**
  - paciente Ana Beatriz;
  - nutricionista Carolyne;
  - administração;
  - páginas públicas sem login.
- **Telas abertas:**
  - paciente: todas as abas e todas as telas do "Meu espaço";
  - nutricionista: as 17 abas da ficha, o editor de dieta e os modelos;
  - administração: todas as telas;
  - páginas públicas: página principal, instalação do app, pré-cadastro e convite.
- **Ações testadas:**
  - água (adicionar e retirar);
  - plano ("marcar como feita" e desfazer, conferindo o Início);
  - lista de compras com itens do plano;
  - mensagem da paciente, que chegou para a nutricionista;
  - pedir horário;
  - campo do prontuário (gravou e sobreviveu ao recarregar; o valor de teste foi apagado);
  - diário com câmera e galeria no emulador.
- **Erros no console:** nenhum. Os únicos dois avisos são das avaliações do Google, que não têm chave no computador, como esperado.
- **Não testado** (depende do banco ou de serviços de fora):
  - login com Google;
  - análise por IA;
  - envio real de arquivos;
  - e-mails;
  - notificações;
  - impressão e PDF;
  - iPhone.
- Ficou uma mensagem de teste ("Teste de mensagem (auditoria)") no chat da Ana, só neste navegador. Admin → Configurações → "Restaurar dados de exemplo" limpa.

## O que já está bom

- Tudo abre sem erro, e os fluxos testados salvam e aparecem do outro lado: paciente → nutricionista no chat, plano → Início.
- O tema escuro ficou consistente em todas as telas da paciente.
- A ficha da paciente é completa, e o prontuário grava sozinho, sem perder dados ao recarregar.
- O admin é claro: contas, aparência, chaves e verificações.

## Problemas e melhorias

Ordem de prioridade.
- **F** = funcionamento.
- **V** = visual.
- **D** = depende de decisão sua ou da Carolyne antes de mexer.

### Prioridade alta

1. **WhatsApp sem o logo (V).**
   - Os 8 lugares que abrem o WhatsApp usam um balão genérico de conversa: contato da paciente, página principal, consultas…
   - Proposta: um ícone único do WhatsApp, o logo verde, usado em todos.
2. **Escala de Bristol sem explicação (F).**
   - Em "Intestino e hábitos", a paciente escolhe de 1 a 7 sem saber o que cada número significa.
   - As imagens já existem no projeto (`public/escalas/bristol-1.png` a `bristol-7.png`, e também `urina.png`), mas nenhuma tela usa.
   - Proposta: mostrar a figura e uma frase curta em cada opção.
3. **Barra de baixo do painel da nutricionista no celular (V).**
   - Cabem 9 itens espremidos, e "Materiais" encosta em "Financeiro".
   - Proposta: 4 atalhos (Início, Pacientes, Agenda, Mensagens) e um "Mais", como na área da paciente.
4. **Lista de compras traz frases inteiras da dieta (F, D).**
   - "Adicionar itens do meu plano" lista cada linha da dieta inteira, por exemplo "Suco de 1 limão espremido + 10 gotas de própolis…", em vez de ingredientes.
   - Como a dieta é texto livre, o sistema não sabe o que é ingrediente.
   - Opções:
     - (a) separar automaticamente por "+" e "OU";
     - (b) a Carolyne marcar uma lista de compras em cada dieta;
     - (c) a paciente editar o item depois de adicionar.
5. **A agenda oferece horários em feriados (F).**
   - Em "Pedir um horário" apareceram 24 e 25/12.
   - Proposta: bloquear feriados nacionais e permitir que a Carolyne bloqueie dias, como férias e congressos.
6. **O prontuário salva sozinho sem avisar (F).**
   - Nenhuma aba tem botão de salvar nem mensagem de "salvo". Funciona, mas a nutricionista fica sem saber se gravou.
   - Proposta: um aviso discreto "Salvo às 14:32" no topo da ficha.

### Prioridade média

7. **Ficha com 17 abas (V).**
   - No celular, as abas ocupam quase a tela toda antes do conteúdo.
   - Proposta: agrupar em 4 ou 5 grupos (Cadastro, Avaliação, Exames, Acompanhamento, Financeiro). No celular, trocar por um seletor.
8. **Consultas da paciente (V).**
   - Dois cartões com o mesmo título "Próximo encontro".
   - A lista de horários livres é longa, um dia embaixo do outro.
   - Proposta: o segundo cartão vira "Depois", e os horários ganham um seletor de dia.
9. **Telas vazias sem graça (V).**
   - Materiais, Pagamentos, Exames e Lista de compras só mostram uma linha de texto.
   - Proposta: ícone, uma frase de convite e o botão da ação.
   - Os dados de exemplo também não têm materiais nem lançamentos, então a demonstração fica pobre.
10. **Chat (V).**
    - A área vazia ocupa a tela inteira, e o cartão do WhatsApp fica abaixo da dobra.
    - Proposta: área menor quando vazia, sugestões de perguntas rápidas ("Posso trocar…?", "Sobre a consulta…") e o WhatsApp visível.
11. **Trocar senha e e-mail pelo próprio app (F, D).**
    - A paciente não tem essa opção, e a nutricionista vê "fale com a administração".
12. **Depois de sair, o login volta para a tela da conta anterior (F).**
    - Ao entrar como nutricionista depois da paciente, o endereço passou por `/minha-area?aba=perfil` antes de ir ao painel.
    - Proposta: limpar o "voltar para" ao sair.
13. **Desenho do copo de água no tema escuro (V).**
    - As cores do desenho são fixas e ficam claras demais no escuro.
14. **Evolução da paciente (F, D).**
    - O gráfico mostra só o peso.
    - A frase "2 anos mais velha" da idade metabólica pode soar negativa para a paciente. Avaliar o texto com a Carolyne.
15. **Calendário só por mês (F).**
    - Para o dia a dia da nutricionista, uma visão de semana ou de dia ajuda mais.

### Prioridade baixa

16. **Nomes diferentes no admin (V).**
    - "Funções e APIs" no computador vira "Sistema" no celular, e "Configurações" vira "Ajustes".
17. **Caminho oficial do app no Android (D).**
    - A página `/app` recomenda instalar pelo Chrome (PWA) e deixa o APK como "versão de teste". A última versão publicada é a 0.1.20, de 30/11.
    - O APK tem câmera direta, notificações e PDF, e o PWA não.
    - Decidir qual é o caminho principal.

## Próximo passo sugerido

Começar pelos itens 1, 2, 3, 6 e 13: são rápidos e não dependem de decisão. Os itens com **D** precisam de resposta antes.

## O que foi feito (22/12/2026, mesma data)

Pedido do Miguel: "pode fazer tudo e, dependendo, baixar uns ícones e utilizar". Tudo testado no navegador, no modo de teste, em 412, 768 e 1280 px e no tema escuro. Não foi testado no celular de verdade nem com o banco ligado.

**Correção desta nota:** no item 2, as figuras da escala de Bristol já apareciam no prontuário da nutricionista. Só a tela da paciente não usava.

| Item | Situação | Como ficou |
|---|---|---|
| 1. WhatsApp sem o logo | Feito | Logo oficial (Simple Icons, licença CC0) em `components/ui/WhatsAppIcon.tsx`, em todos os botões que abrem o WhatsApp |
| 2. Bristol sem explicação | Feito | Cada tipo com a figura e a descrição. A figura da urina continua só no prontuário |
| 3. Barra do celular da nutricionista | Feito | Início, Pacientes, Chat, Agenda e "Mais", com o resto do menu, o perfil e Sair |
| 4. Lista de compras | Feito (opções a + c) | Separa os ingredientes de cada linha da dieta (`pacotes/nucleo/src/compras.ts`, com testes), e a paciente pode tocar no item para editar o nome |
| 5. Feriados na agenda | Feito | Feriados nacionais fechados por padrão, com opção para abrir. O calendário mostra o nome do feriado. Feriados da cidade continuam em "dias fechados" |
| 6. Aviso de salvo | Feito | "Salvo às HH:mm" no topo da ficha |
| 7. 17 abas | Feito | Três grupos (Ficha, Avaliação, Acompanhamento); no celular, uma lista de escolha |
| 8. Consultas da paciente | Feito | "Próximo encontro" e "Depois"; para pedir, escolhe o dia e depois o horário |
| 9. Telas vazias | Feito | Ícone e frase; os dados de exemplo agora têm materiais e lançamentos |
| 10. Chat | Feito | Vazio fica compacto, com sugestões de mensagem; o WhatsApp aparece sem rolar |
| 11. Senha e e-mail | Em parte | A nutricionista ganhou "Trocar minha senha" (com o banco ligado; a paciente já tinha). Trocar o e-mail continua pelo admin, por segurança |
| 12. Voltar para a conta anterior | Feito | Depois de entrar, só volta para a tela pedida se ela for da área da nova conta |
| 13. Copo de água no escuro | Feito | O vidro usa cores do tema |
| 14. Evolução | Feito | Gráfico de peso, gordura ou massa magra. A idade metabólica diz "2 anos acima da idade real" em vez de "mais velha" (vale também para o prontuário). **Confirmar o texto com a Carolyne** |
| 15. Calendário só por mês | Feito | Visão por semana, que abre sozinha no celular |
| 16. Nomes do admin | Feito | "Sistema e APIs" e "Configurações" nos dois tamanhos |
| 17. App no Android | Não mexido | Precisa de decisão: APK ou instalar pelo Chrome |

Achados durante os testes de largura, também corrigidos:
- os valores do Financeiro estouravam o cartão em 768 px;
- no calendário por mês, os nomes nas consultas eram cortados ("08…"). Agora a célula mostra só o horário, e o nome aparece no painel do dia;
- a fileira de dias empurrava a lista de horários da paciente para fora da tela.
