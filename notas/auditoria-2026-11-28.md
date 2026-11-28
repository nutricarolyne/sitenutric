# Auditoria do protótipo (28/11/2026)

Levantamento feito no código antes de criar o servidor. Legenda:

- **Real:** funciona de verdade, sem depender do navegador de quem usa.
- **Só local:** funciona, mas os dados ficam no navegador (localStorage) e não protegem nada.
- **Incompleto:** existe a tela ou parte da lógica, falta o resto.
- **Ausente:** não existe.

## Stack encontrada

| Parte | O que é |
|---|---|
| Site, painel, área da paciente, admin | React 19 + Vite 8 + Tailwind 4, React Router 8, em `apps/web` |
| Regras compartilhadas | `pacotes/nucleo` (tipos, CPF, datas, bioimpedância, mapa metabólico, análise de prato) |
| "Servidor" | 3 plugins do Vite (`apps/web/server`): chaves de API em `.env.local`, avaliações do Google e análise de prato. Só rodam junto com o `npm run dev`/`preview`. |
| Dados | Um objeto JSON no localStorage (`storage.ts`), com contas, senhas em texto puro, fichas, consultas, dietas e fotos do diário em base64 |
| Login | Comparação de e-mail e senha no navegador; sessão de 12 h no localStorage |
| App | PWA: `manifest.webmanifest`, `sw.js` (rede primeiro, cópia offline, recebe foto compartilhada). Não existe app nativo nem publicação em loja. |

## Matriz

| Item | Situação | Observação |
|---|---|---|
| Página principal, seções, WhatsApp | Real | Conteúdo fixo em `config/site.ts` |
| Avaliações do Google | Real, sem chave | Rota no plugin do Vite; não roda em produção sem o Vite |
| Login e sessão | Só local | Senha em texto puro no navegador; qualquer pessoa com o navegador vê tudo |
| Criar conta | Só local | Pede CPF; não pede celular; sem verificação de e-mail, termos sem versão registrada |
| Recuperar senha | Ausente | Só um aviso "peça à nutricionista" |
| Acesso da paciente pela ficha | Só local | Gera senha permanente e mostra na tela |
| Login com Google e Apple | Ausente | |
| Permissões por papel | Só local | Filtragem só na tela; sem servidor não há proteção real |
| Fichas, abas do prontuário | Só local | Edição e cálculos funcionam; sem histórico de alterações |
| Agenda | Só local | Sem disponibilidade, sem bloqueio de horário duplicado, sem lembretes |
| Paciente agenda sozinha | Ausente | |
| Dietas: editor, modelos, impressão | Só local | Ativar arquiva a anterior; sem versões; sem vigência |
| Diário com fotos | Só local | Fotos em base64 no navegador (limite de espaço) |
| Análise de prato por IA | Incompleto | Chamada pelo plugin do Vite, sem login; sem revisão antes de salvar |
| Feedback da nutricionista no diário | Ausente | |
| Exames | Só local | Valores digitados; sem envio de arquivo |
| Evolução e bioimpedância | Só local | Faixas usuais de balança, a confirmar pela Carolyne |
| Meta de água | Só local | Regra única de 35 ml/kg para todas |
| Questionário pré-consulta | Só local | Vira pré-cadastro sem conta |
| Admin: usuários, bloqueio, exclusão | Só local | Excluir conta não apaga ficha (correto) |
| Admin: aparência | Só local | Paleta salva no navegador de quem escolheu, não no site |
| Chaves de API | Incompleto | Ficam no servidor (bom), mas a tela só funciona no computador onde o Vite roda |
| Exportar e restaurar | Só local | A cópia exportada inclui senhas de teste |
| Ambientes teste e produção | Ausente | Dados de exemplo sempre carregados |
| Backup | Ausente | |
| Registro de alterações | Ausente | |
| Financeiro | Ausente | Só "Em breve" (há um campo `payments` na ficha, sem tela) |
| Teleconsulta | Ausente | |
| Notificações | Ausente | |
| Atualização do app | Incompleto | O service worker troca sozinho; não avisa nova versão |
| Página de download | Real | Instruções de PWA; sem selos de loja (correto, não há publicação) |
