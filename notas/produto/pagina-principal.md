# Página principal

Os textos ficam em `apps/web/src/config/site.ts`.

## De onde veio cada parte

| Parte | Origem |
|---|---|
| Nome, CRN, frase, contatos e citação | Cartões e assinatura de e-mail dela |
| Foto | Recorte da assinatura de e-mail, em baixa resolução |
| Sobre | Adaptado do texto de abertura do questionário pré-consulta |
| Especialidades | Lista da assinatura dela. As descrições foram escritas para a página e precisam da revisão dela |
| Atendimento | Fluxo do prontuário e do questionário. Precisa da confirmação dela |
| Dúvidas | Respostas apoiadas nos materiais, sem preços nem regras novas |

## Pendências com a Carolyne

- Revisar todos os textos, principalmente as descrições das especialidades.
- Formação e tempo de experiência, se ela quiser citar em Sobre.
- Atende presencial, online ou os dois? Em qual cidade e endereço? Aceita convênio?
- Valores e política de remarcação, se quiser publicar em Dúvidas.
- Foto em melhor resolução.
- Ela já tem um site com textos próprios de Sobre, Abordagem e Acompanhamento: https://nutricarolynepereira.my.canva.site/. Decidir se esses textos substituem os desta página. Para isso, é preciso colá-los ou enviá-los.

## Depoimentos

Em 02/11/2026, o responsável pelo projeto informou que as pacientes autorizaram o uso das avaliações e das imagens.

A página mostra os depoimentos enviados pelo responsável pelo projeto, com o texto exato e a nota do Google. A nota e o tempo de cada avaliação foram conferidos em 02/11/2026: a nota é atualizada à mão, e o tempo é calculado a partir de um mês aproximado. Falta a foto de Geovana Izabela: salvar em `public/depoimentos/geovana-izabela.png`.

Com a chave da Places API (New) em `.env.local`, a seção passa a mostrar as avaliações ao vivo, com texto original, nome e foto, seguindo as regras do Google: autor, link para o Google Maps, atribuição e aviso de ordenação. Sem chave, ou se a consulta falhar, volta ao conteúdo acima.

- No site publicado, quem consulta é a função `avaliacoes` do Supabase, com a chave no segredo `GOOGLE_PLACES_API_KEY`. No computador, continua a rota `/api/avaliacoes` do Vite.
- Custo informado pelo Google em 02/11/2026: 1.000 consultas grátis por mês e US$ 25 por 1.000 depois disso. Cada visita à página faz uma consulta, sem cache.
- Primeira consulta real em 30/11/2026: 5 avaliações, nota 5,0, lugar "Nutricionista Carolyne Pereira" no Google Maps.
- A seção tem 6 cartões, 3 + 3 no computador: até 5 avaliações (foto, nome e texto de quem avaliou) e, por último, o cartão com a nota, o total e o botão "Ver as N avaliações" para o Google Maps. A Places API devolve no máximo 5 avaliações por consulta, escolhidas pelo Google; mostrar mais exigiria a API do Perfil da Empresa no Google, que precisa de aprovação do Google. Em 30/11/2026 o Google já contava 6 avaliações.

### Google Cloud (configurado em 30/11/2026)

- Conta Google da Carolyne, projeto "Avaliacoes do Google" (`civic-beaker-516400-c8`), só com a Places API (New).
- Chave "Avaliacoes do site (Supabase)", restrita à Places API (New). Sem restrição de site ou IP, porque quem chama é o servidor do Supabase.
- Faturamento: "Minha conta de faturamento", em teste grátis de 90 dias (até cerca de 28/02/2027), com crédito. No teste não há cobrança; quando ele acaba sem upgrade, a API para e a página volta aos depoimentos fixos.
- Alerta "Alerta de gasto do site": R$ 5 por mês, e-mail em 50%, 90% e 100%, contando o custo antes dos créditos.
- **Se fizer upgrade para conta paga:** em Cotas, baixar "GetPlaceRequest per day" para 30 (cerca de 900 por mês, dentro das 1.000 grátis). No teste grátis o Google não deixa editar a cota. O limite de gastos que pausa o serviço não vale para a Places API.
- Não ligar este faturamento ao projeto do Gemini: com faturamento, o Gemini sai do plano grátis.

Sem a API, os textos completos não foram copiados do Google nem do site. Para incluir mais depoimentos, cole os textos em `testimonials`, em `apps/web/src/config/site.ts`, ou envie-os na conversa.

Para publicar depoimentos em `testimonials`:

- Pedir autorização de cada paciente e usar iniciais, como ela já faz no site. As avaliações do Google trazem o nome completo.
- Evitar relatos com resultados, como quilos perdidos, e não usar fotos de antes e depois.
- Confirmar as regras com o CRN9. O Código de Ética de 2018 (Resolução CFN 599) e a Resolução CFN 856/2026 não citam depoimentos, mas restringem a divulgação de resultados e a garantia de resultados. A vigência da 856 consta como 23/01/2027 em uma fonte secundária.

## Visual

As cores e as formas vêm do papel timbrado dela, e a paleta fica em `apps/web/src/index.css`, valendo para o site inteiro.

O efeito do menu é o `TextRoll`, do Skiper UI. A versão gratuita exige crédito, que está no rodapé. Se o efeito sair da página, o crédito pode sair junto.

O botão de sol/lua alterna entre claro e escuro em todas as telas, começa no claro e guarda a escolha em cada navegador. A impressão continua clara.

## Pendências desta versão

- O CRN saiu da página principal e do login a pedido do responsável pelo projeto. Ele continua no painel, no pré-cadastro e nos documentos. Falta confirmar com a Carolyne ou com o CRN9 se o número precisa aparecer na divulgação; para voltar, basta usar `clinic.crn`.
- Os botões "Entrar com Google" e "Entrar com Apple" só mostram um aviso de "em breve". Funcionar de verdade depende do servidor.
- Revisar com ela os textos dos destaques do login em `apps/web/src/components/landing/LoginShowcase.tsx`.
