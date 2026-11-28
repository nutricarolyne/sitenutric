# Metodologia da Carolyne Pereira

Análise feita em 01/11/2026 a partir de `Prontuário Base Software - Copia.xlsx` e do PDF do questionário, ambos sem dados preenchidos de pacientes. Serve de referência para modelar o software.

## Quem ela atende

Nutricionista da saúde da mulher (CRN9 30224). Foco em emagrecimento, fertilidade, endometriose e SOP. As fichas falam sempre em "a paciente".

## Fluxo de atendimento

1. **Antes da consulta:** a paciente responde ao QPC no Google Formulários (50 perguntas).
2. **Importação:** as respostas são coladas na aba `QPC`, que preenche parte de Cadastro, Anamnese e Inquérito Alimentar.
3. **Na consulta:** ela completa à mão o restante da Anamnese, Saúde da Mulher, Intestino e Hidratação, Mapa Metabólico e Inquérito Alimentar.
4. **Interpretação:** a planilha gera classificações por cores e sugere condutas. Texto da própria planilha: "Os resultados representam apoio ao raciocínio clínico nutricional e não constituem diagnóstico médico."
5. **Acompanhamento:** cada retorno adiciona uma coluna em Antropometria e em Exames, e a aba Evolução gera os gráficos.

## Abas e regras

| Aba | Conteúdo | Regras automáticas |
|---|---|---|
| Cadastro | Dados pessoais, consulta, objetivos, queixa, observações, financeiro por consulta (data, consulta, valor, forma, pago, observação) | Idade calculada |
| Anamnese | Saúde, atividade física, hábitos, sono, estilo de vida, comportamento alimentar, motivação de 0 a 10 | Importa do QPC |
| Saúde da Mulher | Ciclo, hormonal, TPM, SOP, endometriose, fertilidade, gestação, climatério | Painel com resultado, interpretação, descrição, causas e conduta |
| Intestino e Hidratação | Escala de Bristol (1 a 7) e cor da urina (1 a 7), até 33 registros | Texto por tipo; água = 35 ml por kg; interpretação integrada |
| Mapa Metabólico | 96 sintomas de 0 a 4 em 13 sistemas | Por sistema: até 5 baixo, até 10 moderado, até 15 elevado, acima muito elevado. Geral: até 40 baixa carga, até 80 atenção, acima alta. Gráfico radar |
| Antropometria | Até 24 avaliações: peso, altura, 8 itens de bioimpedância, 16 circunferências, 9 pregas, RCQ, cintura/altura, peso desejado | IMC |
| Exames | 72 exames, até 13 avaliações, valores de referência próprios e tabela mulher x homem | Status em 19 exames |
| Inquérito Alimentar | Preferências, frequência de 14 grupos, relação com a comida, oportunidades, recordatório de 24 horas | Importa do QPC |
| Evolução | Peso, % de gordura e % de massa magra | Gráficos de linha |

### Regras de Saúde da Mulher

- **SOP:** diagnóstico confirmado = confirmada. Entre 6 sinais: 5 ou mais = alta suspeita; 3 ou mais = moderada; 1 ou mais = leve.
- **Fertilidade:** não deseja engravidar = sem alertas. Tentando há 12 meses ou mais (unidade presumida) = investigar. Demais casos = acompanhar.
- **TPM e Saúde Hormonal:** média dos sintomas de 0 a 3: 2 ou mais = alta; 1 ou mais = moderada; abaixo = baixa.
- **Endometriose:** confirmada; 3 ou mais sinais = suspeita elevada; 1 ou mais = leve.
- **Climatério:** menopausa confirmada; soma de 15 ou mais = avançado; 8 ou mais = possível; 1 ou mais = leve.

## Erros encontrados na planilha

As regras acima são a intenção aparente. Estes pontos não devem ser copiados para o software sem revisão, e os primeiros afetam a planilha em uso hoje.

### Leituras clínicas

| Onde | Problema | Exemplo |
|---|---|---|
| Exames, Hemoglobina Glicada | Referência é menor que 5,7, mas a fórmula testa menor que 99 | 6,5 aparece como normal |
| Exames, Não-HDL | Referência é menor que 130, mas a fórmula testa maior que 50 | 180 aparece como normal |
| Exames, VLDL | Referência é menor que 30, mas a fórmula testa menor que 100 | 50 aparece como normal |
| Exames, Triglicerídeos | Referência é menor que 150, mas a fórmula testa menor que 99 | 120 aparece como alterado |
| Exames, HOMA-Beta | Referência é maior que 100, mas a fórmula testa menor que 2 | 120 aparece como alterado |
| Exames | 53 dos 72 exames não têm status automático | TSH, hemograma e hormônios |
| Saúde da Mulher, Endometriose | Conta respostas "Sim", mas os 4 sintomas são preenchidos de 0 a 3 | A suspeita nunca aparece |
| Saúde da Mulher, Climatério | A soma não inclui fogachos; ganho de peso é Sim/Não e não entra na soma | Máximo real de 15 pontos |
| Saúde da Mulher, linhas 9 a 13 | Interpretação, causas e conduta são textos fixos | Fertilidade em vermelho continua dizendo "Sem sinais relevantes" |
| Saúde da Mulher, SOP | "Alta suspeita" não tem texto próprio e cai em "Baixa compatibilidade" | Provavelmente sempre "Baixa": a fórmula compara o primeiro caractere com um emoji. Testar no Excel |
| Mapa Metabólico, Hormonal | A soma não inclui "Ciclo irregular" | Uma linha fica de fora |
| Intestino, água | A fórmula usa o peso da linha de baixo | Peso na linha 8 resulta em 0 L |

### Respostas importadas do QPC para o campo errado

| Campo | Coluna atual | Traz hoje | Coluna certa |
|---|---|---|---|
| Anamnese, Pratica atividade física | BV | Sempre "Sim" quando há nota da alimentação | CM |
| Anamnese, Modalidade | AV | Sintoma "Memória ruim" | CN |
| Anamnese, Alterações de sono | AR | Sintoma "Feridas que coçam" | CL |
| Anamnese, Dificuldades para mudar hábitos | BM | Acompanhamento para fertilidade | P |
| Anamnese, Como posso ajudar | BN | Perdas gestacionais | O |
| Anamnese, Quem produz as refeições | BS | Frequência de comer fora | BP |

Mapa conferido pela ordem das perguntas do PDF; as colunas BQ a CK batem com o Inquérito Alimentar.

### Outros

- O QPC já pergunta Bristol, cor da urina, ciclo, sintomas e fertilidade, mas nada disso é importado. Ela precisa redigitar.
- O QPC usa 28 sintomas (nunca, ocasionalmente, frequentemente) e o Mapa usa 96 (0 a 4). Falta decidir como relacionar os dois.
- O IMC só é calculado a partir da quarta avaliação; RCQ e cintura/altura são digitados.
- Sem dados, a idade aparece como 126 anos, e a aba Evolução tem o título "Mapa Metabólico".
- Bristol e urina têm uma linha por registro, mas nenhuma coluna de data.
- Valores de referência devem ser confirmados por ela. Glicemia menor que 99, por exemplo, marca o valor 99 como alterado.
- A validação da célula `QPC!N2` guarda a resposta real de uma paciente. Remover antes de compartilhar o arquivo.

## Plano alimentar

Hoje é um Word em texto livre sobre o papel timbrado dela, com medidas caseiras, opções por refeição e sem cálculo de calorias. Título em Playfair Display ExtraBold e texto em Arial.

## Decisões aplicadas no software

Confirmado: os limites e as condutas da planilha são dela. O software corrige apenas as fórmulas que não seguiam as referências dela.

Precisam da validação dela:

- **Endometriose:** sintoma com nota 1 ou mais conta como presente.
- **Climatério:** fogachos e ganho de peso entram na soma, com ganho de peso de 0 a 3. Os limites 8 e 15 foram mantidos, agora com 7 itens.
- **SOP:** "Alta suspeita" usa o texto "Alta compatibilidade com SOP".
- **RCQ e cintura/altura:** calculados com a cintura mínima.
- **Fertilidade:** "Há quanto tempo" passou a ser em meses.
- **QPC para Bristol e urina:** viram o primeiro registro da aba Intestino. Sintomas do QPC só aparecem como referência no Mapa Metabólico.
- **Consentimento:** o pré-cadastro pede autorização para uso dos dados. O texto precisa ser revisado.

## Dúvidas para confirmar com ela

- Textos de descrição, causas e conduta para resultados desfavoráveis em Saúde da Mulher. O Excel só tem os favoráveis, e o painel avisa que falta o texto.
- O plano base traz detalhes que parecem de uma paciente (Muay Thai, garrafa verde, horário de trabalho, medicamentos). "Lanche da tarde 1" começa na Opção 2 e não há jantar.
- A imagem de urina tem 6 tons, mas a escala tem 7 tipos. O cadastro presencial usa as cores da imagem e um tom intermediário para o tipo 6 (âmbar); falta ela confirmar.
- O cadastro presencial segue a ordem: dados, objetivos, saúde, medidas, intestino e hidratação, saúde da mulher, alimentação e rotina. Confirmar se é a ordem da consulta dela. Mapa Metabólico e Exames ficam para depois do cadastro.
- A tabela de referência para homens fica de fora? As fichas falam só em pacientes mulheres.
- Onde fica a agenda hoje?

## Identidade visual

- **Referência de menu:** `SOFTWARE.jpg`, com Início, Cadastro, Anamnese, Saúde da Mulher, Intestino e Hidratação, Mapa Metabólico, Antropometria, Exames, Inquérito Alimentar e Evolução.
- **Fontes:** Cormorant Garamond no nome e Montserrat nos demais textos. Assinatura manuscrita apenas em detalhes.
- **Cores:** rosa `#C1767F`, rosa antigo `#E7B6A8`, nude `#F3D6C9`, fundo `#F9F2EC`, verde `#A7B29A`, verde-claro `#CBD5C0`, dourado `#F8DDB7`. Os arquivos trazem variações; confirmar a paleta final.
- **Legibilidade:** rosa e verde têm pouco contraste sobre o creme. Textos pequenos precisam de versões mais escuras.
