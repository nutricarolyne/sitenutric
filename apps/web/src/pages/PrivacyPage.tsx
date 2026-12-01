import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { clinic } from '../config/clinic'
import { contact } from '../config/site'
import { asset } from '../lib/asset'

// Política de privacidade (rascunho de 30/11/2026, a revisar pela Carolyne e, se possível, por advogado).
// Descreve só o que o site faz de fato. Ao mudar serviços ou dados coletados, atualizar aqui e a data.
export const PRIVACY_PATH = '/privacidade'
const ATUALIZADA_EM = '30 de novembro de 2026'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-2xl font-medium text-brand-900">{title}</h2>
      {children}
    </section>
  )
}

export function PrivacyPage() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 pt-[calc(0.75rem+env(safe-area-inset-top))]">
        <Link to="/" className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-brand-50 hover:text-brand-900">
          <ArrowLeft className="size-4" aria-hidden />
          Voltar ao site
        </Link>
        <ThemeToggle />
      </header>

      <main className="mx-auto grid max-w-3xl gap-8 px-4 py-10 text-[0.95rem] leading-relaxed [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">
        <div className="flex items-center gap-4">
          <img src={asset('/marca/logo.png')} alt="" className="w-16" />
          <div>
            <h1 className="font-display text-4xl font-medium tracking-tight text-brand-900">Política de privacidade</h1>
            <p className="mt-1 text-sm text-muted">Atualizada em {ATUALIZADA_EM}</p>
          </div>
        </div>

        <p>
          Esta política explica como o site e o app de {clinic.fullName}, nutricionista ({clinic.crn}), tratam os seus dados pessoais, de acordo com a Lei
          Geral de Proteção de Dados (Lei 13.709/2018, LGPD). A responsável pelos dados é {clinic.fullName}, que você pode contatar pelo e-mail{' '}
          <a href={`mailto:${contact.email}`} className="font-semibold text-brand-700 underline">
            {contact.email}
          </a>{' '}
          ou pelo WhatsApp {contact.phone}.
        </p>

        <Section title="Quais dados coletamos">
          <ul>
            <li>
              <strong>Cadastro e conta:</strong> nome, e-mail, CPF, telefone e senha (guardada de forma cifrada; ninguém consegue lê-la).
            </li>
            <li>
              <strong>Entrar com Google:</strong> nome, e-mail e foto de perfil que o Google envia quando você escolhe esse login. Não recebemos a sua senha do
              Google.
            </li>
            <li>
              <strong>Atendimento nutricional:</strong> as informações da sua ficha, como questionário pré-consulta, histórico de saúde, medidas, exames, plano
              alimentar, consultas e anotações da nutricionista. São dados de saúde, tratados com cuidado especial.
            </li>
            <li>
              <strong>Diário alimentar e mensagens:</strong> os registros, as fotos das refeições e as mensagens que você envia pela área da paciente.
            </li>
            <li>
              <strong>No seu navegador:</strong> a sessão de login e preferências, como o tema claro ou escuro. O site não usa cookies de publicidade nem
              ferramentas de rastreamento.
            </li>
          </ul>
        </Section>

        <Section title="Para que usamos">
          <ul>
            <li>Realizar o atendimento nutricional e montar e acompanhar o seu plano alimentar.</li>
            <li>Dar acesso à sua área no site e no app, com dieta, consultas, evolução e diário.</li>
            <li>Agendar consultas e falar com você sobre o atendimento.</li>
            <li>Enviar e-mails do login, como confirmação de conta e troca de senha.</li>
            <li>Enviar novidades e conteúdos por e-mail, só se você marcar essa opção. Dá para desmarcar quando quiser.</li>
          </ul>
          <p>
            Os dados de saúde são usados para a prestação do atendimento nutricional (tutela da saúde, art. 11 da LGPD) e com o seu consentimento, dado ao
            aceitar os termos.
          </p>
        </Section>

        <Section title="Com quem compartilhamos">
          <p>Não vendemos nem alugamos os seus dados. Eles passam apenas pelos serviços que fazem o site funcionar:</p>
          <ul>
            <li>
              <strong>Supabase:</strong> banco de dados e login, com servidores em São Paulo, Brasil.
            </li>
            <li>
              <strong>Google:</strong> login com Google; envio dos e-mails do login (Gmail); exibição das avaliações públicas do Google Maps na página principal; e,
              quando você usa a análise de foto do prato, envio da foto ao Google Gemini para estimar os nutrientes. Conforme os termos do Google, no plano
              gratuito do Gemini o conteúdo enviado pode ser usado pelo Google para melhorar os produtos dele. Por isso, não fotografe pessoas nem documentos.
            </li>
            <li>
              <strong>GitHub:</strong> hospedagem das páginas do site.
            </li>
          </ul>
          <p>Também podemos compartilhar dados quando a lei ou uma autoridade exigir.</p>
        </Section>

        <Section title="Segurança e acesso">
          <p>
            O acesso aos dados segue regras de permissão no banco: cada paciente vê apenas os próprios dados, e só a nutricionista responsável vê as fichas que
            atende. A conexão com o site é sempre criptografada (HTTPS).
          </p>
        </Section>

        <Section title="Por quanto tempo guardamos">
          <p>
            Enquanto a sua conta e o acompanhamento existirem e, depois disso, pelo prazo exigido pelas normas profissionais da nutrição para o registro dos
            atendimentos. Fora desses casos, os dados são excluídos ou anonimizados a seu pedido.
          </p>
        </Section>

        <Section title="Seus direitos">
          <p>Pela LGPD, você pode pedir a qualquer momento:</p>
          <ul>
            <li>confirmação de que tratamos os seus dados e acesso a eles;</li>
            <li>correção de dados incompletos ou desatualizados;</li>
            <li>exclusão, anonimização ou bloqueio de dados desnecessários;</li>
            <li>portabilidade dos dados e informação sobre com quem eles são compartilhados;</li>
            <li>revogação do consentimento.</li>
          </ul>
          <p>
            Para isso, escreva para{' '}
            <a href={`mailto:${contact.email}`} className="font-semibold text-brand-700 underline">
              {contact.email}
            </a>
            . Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
          </p>
        </Section>

        <Section title="Mudanças nesta política">
          <p>Quando esta política mudar, a data no topo da página é atualizada. Mudanças importantes são avisadas na sua área ou por e-mail.</p>
        </Section>
      </main>
    </div>
  )
}
