# Plano de integrações

Pesquisa feita em 01/11/2026. Conferir preços e regras de novo antes de implementar.

## Ordem combinada

| # | Integração | O que faz | Observações |
|---|---|---|---|
| 1 | WhatsApp por link (`wa.me`) | Abre a conversa com a mensagem pronta | Feito no plano alimentar. Grátis, sem API e sem servidor |
| 2 | Tabelas de alimentos: TACO, IBGE, TBCA, Tucunduva e USDA | Cálculo de calorias e nutrientes, e medidas caseiras em gramas | Pedido da Carolyne em 28/11/2026. Licença e ordem em `decisoes/2026-11-28-tabelas-de-alimentos.md`: TACO e IBGE com a fonte citada, USDA livre (CC0), TBCA com licença paga e Tucunduva só com autorização |
| 3 | Servidor, login e banco de dados | Pré-requisito para dados reais, link do pré-cadastro e próximas integrações | Dados de saúde: atenção à LGPD |
| 4 | Google Agenda e Meet | Sincroniza consultas e cria link de reunião | Em modo de teste, o acesso expira a cada 7 dias. Confirmar se a agenda exige verificação |
| 5 | WhatsApp oficial (Cloud API) | Lembretes e confirmações automáticas | Cobra por mensagem entregue. Conferir a tabela oficial em reais |
| 6 | Mercado Pago | Pix e baixa automática | Confirmar a taxa atual |
| 7 | Instagram | Direct, posts e métricas | Exige conta profissional. Não serve para lembretes. Não puxa fotos de conta pessoal (ver `decisoes/2026-11-27-diario-e-ia.md`) |
| 8 | Google Gemini (IA) | Estima nutrientes pela foto do prato no diário da paciente | Feito em 27/11/2026 com a OpenAI e trocado para o Gemini em 28/11/2026 (`decisoes/2026-11-28-ia-gemini.md`). A foto sai do Brasil: revisar LGPD |

## Decisões

- Não usar APIs não oficiais de WhatsApp (Evolution API com Baileys): risco de banir o número de trabalho.
- Lembretes e títulos na agenda não devem conter dados de saúde.
