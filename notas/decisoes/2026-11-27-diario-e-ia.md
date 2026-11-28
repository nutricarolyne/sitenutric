# 27/11/2026: diário alimentar com foto e nutrientes por IA

## Pedido

Na área da paciente, enviar foto do prato (ou trazer do Instagram) e calcular os nutrientes com IA, colando a chave da OpenAI.

## O que foi feito

- **Área da paciente → aba Diário:** escolhe a refeição (o site sugere pelo horário), tira foto, escolhe da galeria ou cola uma imagem copiada, escreve como foi e salva. O botão "Calcular nutrientes com IA" mostra calorias, proteínas, carboidratos, gorduras e fibras por alimento, com o grau de confiança e o aviso de que é estimativa.
- **Ficha da paciente → aba Diário Alimentar:** a nutricionista vê os registros e as análises (só leitura).
- **Admin → Funções e APIs → Chaves de API:** campos para a chave da OpenAI e para o modelo. A verificação "Análise de prato com IA (OpenAI)" diz se está pronta.
- **Admin → Configurações:** chave "Análise de prato com IA" para ligar ou desligar.
- **Celular (Android, app instalado):** na galeria, "Compartilhar" → o app abre o diário já com a foto.
- **Servidor:** rotas `/api/ia/status` e `/api/analisar-prato` em `apps/web/server/mealAnalysisPlugin.ts`. A instrução e o formato da resposta ficam em `pacotes/nucleo/src/mealAnalysis.ts`, que também confere a resposta e soma os totais.

## Decisões tomadas sem você (dá para mudar)

| Decisão | Por quê | Onde mudar |
|---|---|---|
| Modelo padrão `gpt-6-luna` | Na lista oficial da OpenAI (consultada em 27/11/2026) é o indicado para muito volume com custo baixo. Vários modelos antigos estão marcados para desligar | Campo "Modelo da OpenAI" nas Chaves de API |
| Foto reduzida para 1024 px antes de ir para a IA, e miniatura de 320 px guardada no diário | Menos custo e cabe no navegador. A foto original não fica guardada | `apps/web/src/components/diary/diaryTools.ts` |
| No máximo 15 análises a cada 10 minutos por endereço de rede | O site abre pela Radmin e pelo Wi-Fi e ainda não tem login de verdade no servidor: sem limite, qualquer pessoa da rede gastaria a conta da OpenAI | `LIMIT` em `mealAnalysisPlugin.ts` |
| Totais somados pelo site, não copiados da IA | Uma regra só, conferível | `pacotes/nucleo/src/mealAnalysis.ts` |
| Análise vem ligada | Sem chave da OpenAI ela já aparece como indisponível | Admin → Configurações |

## Instagram

Não existe forma oficial de puxar fotos de uma conta pessoal do Instagram. A API da Meta só dá acesso a contas profissionais, e o oEmbed (o "incorporar") deixou de devolver a imagem do post desde novembro de 2025. Copiar a página do post por robô vai contra as regras do Instagram. Por isso o caminho é salvar a foto no celular e escolher pela galeria, colar a imagem copiada ou compartilhar da galeria para o app.

## O que depende de você

1. **Chave da OpenAI:** criar em platform.openai.com e colar em Funções e APIs, abrindo o site em `http://localhost:5173`. Cada análise é cobrada pela OpenAI; vale pôr um limite de gasto na conta.
2. **LGPD:** a foto da refeição vai para a OpenAI, fora do Brasil. A tela avisa antes de enviar, mas o texto de consentimento e a política de privacidade precisam de revisão jurídica antes de pacientes reais.
3. **Valores da IA são estimativas.** Antes de usar com pacientes, a Carolyne deve testar com pratos conhecidos e dizer se a precisão serve.
4. **Fotos com servidor:** hoje a miniatura fica no navegador da paciente e só a nutricionista daquele mesmo navegador vê. Com o servidor, as fotos vão para o armazenamento dele e a nutricionista vê de qualquer lugar.
