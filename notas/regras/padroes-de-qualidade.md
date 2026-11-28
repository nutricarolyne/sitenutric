# Padrões de qualidade do projeto

Use estes padrões ao criar ou alterar telas. Eles valem como padrão de qualidade; quando um deles não fizer sentido para a tela, avise antes de deixar de fora.

## Como trabalhar

- Antes de editar, leia a tela afetada e as telas vizinhas, e siga os nomes, a organização e o nível de complexidade que já existem.
- Faça mudanças pequenas e focadas. Não traga framework nem dependência nova sem pedido explícito.
- Não invente regra de negócio. Se algo estiver ambíguo, pergunte antes de decidir.
- Ao terminar, explique em português o que mudou, como funciona e como foi validado.
- Não faça commit nem envio sem pedido. Quando pedirem, use commits pequenos, um assunto por commit, e atualize a branch pela principal antes de enviar.

## Listas, tabelas e filtros

- Cards de resumo são clicáveis e filtram a lista da própria tela, sem trocar de página. Use botão nativo e indique o card ativo.
- Card, campo de busca e seletor de status funcionam juntos e ficam sincronizados: mudar um atualiza os outros.
- O número de cada card é calculado das mesmas linhas que a lista mostra. Nunca use número fixo.
- Toda lista tem mensagem para dois casos: ainda não há dados, e o filtro não encontrou nada.
- Ofereça um botão de atualizar que mantém os filtros preenchidos e avisa se não houver conexão.
- Ações por linha ficam em um menu. Ação indisponível aparece desabilitada, com o motivo visível ao passar o mouse.

## Formulários

- Cadastro e edição usam o mesmo formulário, e o resultado aparece na lista na hora.
- Valores derivados (status, totais, percentuais) são calculados enquanto a pessoa digita, com a regra escrita em um lugar só.
- Valide com os recursos nativos do navegador e leve o foco ao primeiro campo com erro.
- Em envios importantes, mostre um resumo para revisão antes de confirmar.
- Preenchimento automático por serviço externo (como CEP) tem tempo limite, não apaga o que a pessoa já digitou e deixa preencher à mão se o serviço falhar.

## Dados e regras

- Todo acesso a dados passa por uma camada única, que valida o que leu e devolve um valor padrão se o dado estiver corrompido.
- Separe o identificador interno do código mostrado na tela.
- Etapas de um fluxo seguem ordem e têm bloqueios explícitos. Ação fora de ordem é recusada com mensagem clara.
- O texto de cada status vem de uma função só, para as telas não se contradizerem.
- Dados de exemplo e recursos simulados são identificados como tal na própria tela.
- Painéis e resumos são calculados dos dados reais, não de valores fixos.

## Estrutura e navegação

- Menu e cabeçalho ficam em um único lugar e são reaproveitados por todas as telas, com a página atual marcada.
- Telas restritas conferem a sessão, que tem validade, e impedem um perfil de entrar na área de outro.

## Avisos e mensagens

- Notificações são derivadas dos dados e têm opção de limpar.
- Contadores de não lido se baseiam em quando o item foi visto pela última vez e somem ao abrir.
- Telas de conversa mostram a lista ao lado do detalhe; em tela estreita, um de cada vez.
- Mudanças feitas em outra aba aparecem sem recarregar a página.

## Acessibilidade

- Use botões e links nativos. Tudo funciona pelo teclado e o foco é sempre visível.
- Informe o item atual e os estados ativos para leitores de tela, e dê nome a ícones sem texto.
- Em janelas e diálogos: o foco fica preso dentro, Esc fecha e o foco volta para onde estava.
- O layout funciona em celular, sem rolagem horizontal.

## Antes de dar por concluído

- Confira a sintaxe dos arquivos alterados e procure erros no console do navegador.
- Teste o fluxo de verdade: preencher, salvar, filtrar, lista vazia, teclado e tela estreita.
- Quando houver mais de um perfil, teste os dois lados na mesma sessão de navegador.
- Confira o estado do controle de versão para garantir que só os arquivos pretendidos mudaram.
- Guarde imagens de antes e depois fora do repositório.
- Diga com clareza o que foi testado e o que não foi.

## Neste projeto

- As imagens de teste ficam em `C:\Users\migue\Documents\Carol-capturas`, fora da pasta do projeto, uma pasta por assunto.
- O projeto ainda não usa git. Enquanto for assim, não há como conferir o controle de versão; a conferência é pela lista de arquivos alterados no fim de cada tarefa.
- Botão de atualizar e aviso de conexão: hoje os dados ficam no navegador, então atualizar não traz nada novo. Passa a valer quando existir o servidor.
- Notificações, contadores de não lido e telas de conversa: ainda não existem telas assim.

### Onde o padrão ainda não chegou (27/11/2026)

- Menu de ações por linha: feito no admin. Nas abas do prontuário, em Dietas e em Modelos as linhas ainda têm só o botão de excluir.
- Cards que filtram a lista: feitos em Pacientes e em Usuários (admin). Dietas e Calendário não foram revistos.
- Resumo para revisão antes de enviar: falta no Criar conta e no pré-cadastro.
- Formulários do prontuário e o "mesmo formulário para cadastro e edição": não foram revistos.
