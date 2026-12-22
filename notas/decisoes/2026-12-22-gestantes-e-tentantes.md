# Gestantes e tentantes (22/12/2026)

## Pedido

O Miguel pediu para conferir como o sistema atende gestantes e pessoas tentando engravidar ("às vezes muda o formulário e algumas coisas que têm que levar em questão") e aplicar o que for recomendado.

## Como estava

- A paciente podia dizer no app que estava grávida e informar a DUM, mas a nutricionista não via isso em destaque.
- No prontuário, a seção "Gestação" tinha só o histórico (nº de gestações, partos, abortos).
- O questionário de pré-cadastro não tinha a opção "estou grávida", e a pergunta do ciclo era obrigatória, sem resposta certa para a gestante.
- A ficha mostrava IMC e bioimpedância normalmente, o que não se aplica à gestação.

## O que foi feito

- **Núcleo** (`pacotes/nucleo/src/gestacao.ts`, com testes):
  - momento da paciente (gestante, amamentando, tentando). O que a nutricionista marca no prontuário vale mais; sem marcação, vale o que a paciente informou no app;
  - datação pelo ultrassom, com preferência sobre a DUM;
  - trimestre (até 13 semanas é o 1º, de 14 a 27 o 2º, de 28 em diante o 3º);
  - faixa de ganho de peso pelo IMC pré-gestacional;
  - duração do ciclo pelos dias marcados como "Estou menstruada".
- **Prontuário, aba Mulher:**
  - novas seções "Gestação atual" e "Pós-parto e amamentação";
  - "Gestação" passou a se chamar "Histórico obstétrico", com os mesmos campos;
  - mais campos na Fertilidade (ciclo, duração, ovulação, ácido fólico, parceria).
- **Ficha:**
  - selo "Gestante · 22s 3d · 2º tri" (ou "Tentando engravidar" ou "Amamentando") no topo;
  - na gestante, o card de IMC vira "Ganho na gestação";
  - a aba Mulher abre com o painel do momento: datação, parto previsto, IMC pré-gestacional, ganho até agora e lembretes para a consulta;
  - em Antropometria, aviso de que a bioimpedância não é indicada na gestação.
- **Questionário:**
  - opção "Estou grávida" em "Está tentando engravidar?";
  - "Não menstruo - Estou grávida ou amamentando" no ciclo;
  - pergunta opcional da DUM;
  - a resposta já marca "Está grávida atualmente" na ficha.
- **App da paciente:**
  - na gestação, semanas, trimestre e parto previsto, e sintomas próprios (enjoo, azia, prisão de ventre, aversões...);
  - fora da gestação, o cartão "Seu ciclo", com a última menstruação e a duração média;
  - se a nutricionista registrou o ultrassom, o app usa essa datação.

Não precisou de migração: tudo fica na ficha (`dados` em jsonb) e nos registros que já existiam.

## Decisões

- **Faixa de ganho de peso:** Kac et al., 2021, a mesma da Caderneta da Gestante do Ministério da Saúde (2022).
  - Baixo peso: 9,7 a 12,2 kg.
  - Eutrofia: 8 a 12 kg.
  - Sobrepeso: 7 a 9 kg.
  - Obesidade: 5 a 7,2 kg.
- **Sem janela fértil no app:** o cálculo pelo calendário é pouco confiável e poderia passar uma falsa segurança. O app mostra só a duração dos ciclos.
- **Lembretes:** são gerais (ácido fólico, segurança dos alimentos, álcool e cafeína, bioimpedância) e trazem o aviso de que a conduta é da nutricionista.

## Depende de quem

- **Carolyne:**
  - confirmar a faixa de ganho e o texto dos lembretes;
  - dizer se quer outra referência (por exemplo, a do IOM 2009);
  - dizer se quer perguntas a mais no questionário para gestantes.
- **Pendente:** curva de ganho por semana (gráfico) e orientações próprias para a gestação (material para a paciente). Fica para quando a Carolyne definir o conteúdo.
