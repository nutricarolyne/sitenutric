# 28/11/2026: tabelas de alimentos para montar a dieta

## A decisão

Para montar a dieta, calcular calorias e nutrientes e converter quantidades (g, kg, ml, medidas caseiras), o site vai considerar estas tabelas, a pedido da Carolyne:

| Tabela | Quem publica | O que traz | Pode usar no site? |
|---|---|---|---|
| **TACO** (4ª edição, 2011) | NEPA/UNICAMP | Composição de alimentos brasileiros por 100 g | A obra permite reprodução total ou parcial **com a fonte citada**. Não há texto sobre uso em software: confirmar com o NEPA (taco@unicamp.br) antes de publicar |
| **IBGE** (POF 2008-2009) | IBGE | Composição nutricional de cerca de 1.970 alimentos e preparações, e a **Tabela de Medidas Referidas** (medidas caseiras em gramas, cerca de 9.980 medidas) | Publicação pública do IBGE; usar com a fonte citada. É a base para converter colher, xícara, unidade etc. em gramas |
| **TBCA** | FoRC/USP | A mais completa e atualizada (mais de 3.500 alimentos) | A consulta é grátis, mas **usar a base em outra ferramenta exige licença paga**. Só entra com a licença |
| **Tucunduva** (Philippi, *Tabela de composição de alimentos: suporte para decisão nutricional*) | Livro (editora) | Composição e medidas caseiras | Obra com direitos autorais: **só entra com autorização da autora/editora**. Não digitar nem importar o livro sem isso |
| **USDA FoodData Central** | Departamento de Agricultura dos EUA | Alimentos em inglês, incluindo industrializados e suplementos | **Domínio público (CC0)**: pode usar, pedindo que se cite a fonte. A API pede uma chave grátis, que fica nos segredos do Supabase, nunca no site |

## Como hoje funciona

- A dieta é texto livre com medidas caseiras, como no Word da Carolyne, **sem cálculo de calorias**.
- A lista de alimentos do painel (`FoodItem`) guarda só o texto da medida, sem nutrientes.
- A tela "Funções e APIs" mostra o cálculo como "Aguardando autorização para usar a tabela TACO".

## Como deve funcionar (proposta)

- **Um cadastro de alimentos com a fonte:** cada alimento guarda de qual tabela veio (e a versão), o código original e os valores por 100 g: energia, proteína, carboidrato, gordura e fibra, com espaço para micronutrientes.
- **Medidas caseiras ligadas ao alimento:** "1 colher de sopa = 25 g", com a fonte (IBGE, Tucunduva...). Gramas, quilos, mililitros e litros convertem direto.
- **Cálculo:** valor por 100 g × gramas da porção ÷ 100. Somar por refeição e por dia.
- **Mostrar a fonte** do valor usado, e deixar a Carolyne escolher a tabela quando o mesmo alimento existir em mais de uma.
- O texto livre da dieta continua existindo; o cálculo é uma ajuda, não substitui o plano.

## Ordem sugerida

1. **TACO + medidas do IBGE**, depois de confirmar o uso da TACO com o NEPA.
2. **Composição do IBGE**, para alimentos e preparações que a TACO não tem.
3. **USDA**, pela API, para o que não existir nas tabelas brasileiras.
4. **TBCA e Tucunduva**, só depois da licença e da autorização.

## Pendente com a Carolyne

- Qual tabela vale primeiro quando o mesmo alimento estiver em mais de uma.
- Se o cálculo aparece só para ela ou também para a paciente.
- Se vale pagar a licença da TBCA e pedir a autorização do Tucunduva.

## Fontes

- TACO 4ª edição: https://www.nescon.medicina.ufmg.br/biblioteca/imagem/1549.pdf
- TBCA (licença para uso em outra ferramenta): https://jornal.usp.br/?p=268561
- IBGE, composição e medidas referidas (POF 2008-2009): https://biblioteca.ibge.gov.br/visualizacao/livros/liv50002.pdf
- USDA FoodData Central (licença CC0 e chave da API): https://fdc.nal.usda.gov/api-guide
