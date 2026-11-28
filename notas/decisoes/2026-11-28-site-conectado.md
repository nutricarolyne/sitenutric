# 28/11/2026: site ligado ao Supabase

## O que mudou

- **Login de verdade.** Com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` preenchidos, o site entra pelo Supabase. A senha é conferida no servidor e ninguém consegue ver a senha de ninguém (o banco guarda só um hash). Sem as duas variáveis, o site continua no modo de teste, com os dados no navegador.
- **Dados no banco.** As telas não mudaram. `apps/web/src/data/nuvem.ts` lê tudo o que a conta pode ver ao entrar e, a cada mudança, compara com o que já está salvo e manda só a diferença. Se o banco recusar (por exemplo, horário ocupado), aparece o aviso e a tela volta ao que está salvo. Ao voltar para a aba depois de 1 minuto, recarrega o que mudou em outro aparelho.
- **Prontuário separado.** Anamnese, observações e respostas do questionário vão para `anotacoes_internas`, que a paciente nunca recebe. Medidas, exames e evolução ficam na ficha, que ela pode ler.
- **Fotos do diário** vão para o Storage privado (`diario/<id da ficha>/`). Na tela aparecem por links temporários de 1 hora.
- **Esqueci minha senha** (`/esqueci-senha`) manda o link por e-mail; o link abre `/nova-senha`, onde a pessoa cria a senha nova. No admin, cada conta tem "Enviar link de nova senha".
- **Convite da paciente** (`/convite/<código>`): na ficha, "Gerar convite" cria um link de uso único que vale 7 dias, com botão para mandar pelo WhatsApp. A paciente cria a conta ou entra, e a conta é ligada à ficha que já existe. Substitui a senha gerada pela nutricionista.
- **Criar conta** pede também o celular/WhatsApp. Se o Supabase pedir confirmação do e-mail, a tela avisa.
- **Pré-cadastro** sem login chama a função `enviar_pre_cadastro` do banco, que só cria a ficha.
- **Admin:** os números da visão geral vêm da função `resumo_admin` (o admin não abre fichas). Bloquear, desbloquear e excluir usam funções do banco. "Restaurar exemplo" fica desligado com o banco.
- **Primeiro acesso da Carolyne:** o plano base, os modelos de refeição e a lista de alimentos são copiados para o banco sozinhos, se estiverem vazios.
- **IDs** novos são UUID (o formato do banco), também no modo de teste.

## Configuração feita

| Onde | O quê |
|---|---|
| Supabase → SQL | `migrations/20261128120000_site_conectado.sql` aplicada |
| Supabase → Authentication → URL Configuration | Site URL `https://nutricarolyne.github.io/sitenutric/`; redirecionamentos para o site e para `http://localhost:5173` |
| GitHub → Settings → Secrets and variables → Actions → Variables | `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (públicos) |
| `.github/workflows/pages.yml` | Passa as duas variáveis para o build |

## O que depende do Miguel

1. **Serviço de e-mail (SMTP), por exemplo o Resend.** Sem ele, o Supabase só manda e-mail para quem é da equipe do projeto, com limite baixo por hora, e com o modelo padrão dele. Com o SMTP ligado, os e-mails da Carolyne (`supabase/emails/`) podem ser colados em Authentication → Emails. Até lá, pacientes que criarem conta pelo site não recebem a confirmação; o caminho seguro é o convite pela ficha.
2. **Login com Google e Apple:** precisa das contas de desenvolvedor.
3. **Termos de uso e política de privacidade:** o texto e a revisão jurídica.

## Ainda falta (próximas etapas)

- Aparência e paleta salvas no servidor (hoje valem por navegador).
- Pedidos de consulta pela paciente (estado "solicitada"), lembretes, retorno da nutricionista no diário.
- Exames com arquivo (bucket `exames` já existe).
- Módulos do protótipo novo (hidratação, lista de compras, receitas, mensagens).
