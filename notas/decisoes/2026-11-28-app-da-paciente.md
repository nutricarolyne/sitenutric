# 28/11/2026: área da paciente no formato de app e app Android

## Base

O protótipo `02_Area_Paciente_V12.html` que a Carolyne mandou (pacote "Nutri_Carol_Pacote_Completo_para_Miguel", só no PC do Miguel, em Downloads). Os textos e a organização vieram de lá; as cores e as fontes são as do site.

## Área da paciente (`/minha-area`)

Barra de abas embaixo, como num app: **Início, Plano, Diário, Água e Mais**. Cada tela fica no endereço (`?aba=agua`), então o "voltar" do celular funciona.

| Tela | O que faz | Onde fica salvo |
|---|---|---|
| Início | Data, próximo encontro, rotina do dia (refeições feitas), atalhos | — |
| Plano | Refeições da dieta publicada com as opções; "Marcar como feita"; orientações (temperos, água); plano completo e PDF | `registros` tipo `refeicao` |
| Diário | O diário com foto que já existia | `diario` |
| Água | Botões de 150/200/300/500 ml e outra quantidade; desfazer o último; registros do dia | `registros` tipo `agua` |
| Mais → Evolução | Gráfico do peso e última avaliação | — |
| Mais → Lista de compras | Itens da paciente; "Adicionar itens do meu plano" mostra as linhas de cada refeição para ela escolher; marcar comprado; filtros; recomeçar | `registros` tipo `compras` |
| Mais → Consultas | Próxima e histórico; pedir para remarcar ou avisar falta pelo WhatsApp | — |
| Mais → Ciclo e sintomas / Minha gestação | "Está grávida?"; sintomas do ciclo; na gestação, DUM → idade gestacional e data provável do parto | `registros` tipos `ciclo` e `gestacao` |
| Mais → Intestino e hábitos | Bristol 1 a 7, sintomas e observação | `registros` tipo `intestino` |
| Mais → Contato e Meu perfil | WhatsApp, e-mail, Instagram; tema, trocar senha, instalar, sair | — |

### Decisões

- **Meta de água** é a que a Carolyne escreve na seção "Ingestão de água" do plano (ex.: "3,0 a 3,5 litros por dia"); a barra usa o menor valor. Sem número com unidade, não aparece meta. Não há meta universal (como 35 ml/kg) para a paciente.
- **Lista de compras** não soma as opções com "OU": a paciente escolhe as linhas que vai usar.
- **Gestação:** DUM + 280 dias, apresentado como estimativa a confirmar.
- **Remarcar e cancelar** vão pelo WhatsApp (sem automação); a Carolyne confirma na agenda.
- Ficaram de fora por enquanto, porque precisam de conteúdo ou integração: receitas, materiais, desafios, chat interno, teleconsulta, pagamentos e notificações.

## Painel da Carolyne

Na ficha, aba **Registros do app**: água dos últimos 7 dias (verde quando bateu a meta), refeições feitas por dia, ciclo/gestação e check-ins do intestino. Só leitura.

## Banco

`migrations/20261128150000_registros_da_paciente.sql` (aplicada). Testes de acesso agora com 28 itens, todos passando no projeto real.

## App Android

`apps/celular`: projeto do Capacitor 8 (Android, SDK 36), nome **Nutri Carol**, identificador `br.com.nutricarol.app` (provisório até publicar). Ícone e tela de abertura gerados do logo. `ferramentas/gerar-apk.cmd` faz o build, gera o APK e instala no emulador "Carol". Dentro do app, o site abre no login e os links de e-mail apontam para o site publicado.

Não deu para gerar o APK aqui (o ambiente do Claude não acessa os servidores do Google/Gradle); o primeiro APK sai no PC do Miguel pelo `gerar-apk.cmd`.
