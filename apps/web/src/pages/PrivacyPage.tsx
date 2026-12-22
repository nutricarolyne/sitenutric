import { LegalPage, LegalSection } from '../components/legal/LegalPage'
import { clinic } from '../config/clinic'
import { contact } from '../config/site'

// Política de privacidade (rascunho de 30/11/2026, a revisar pela Carolyne e, se possível, por advogado).
// Descreve só o que o site faz de fato. Ao mudar serviços ou dados coletados, atualizar aqui e a data.
export const PRIVACY_PATH = '/privacidade'
export const PRIVACY_UPDATED = '1º de dezembro de 2026'

export function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidade" updatedAt={PRIVACY_UPDATED}>
      <PrivacyContent />
    </LegalPage>
  )
}

/** Texto da política: na página /privacidade e na janela que abre no login e no cadastro. */
export function PrivacyContent() {
  return (
    <>
        <p>
          Esta política explica como o site e o app de {clinic.fullName}, nutricionista ({clinic.crn}), tratam os seus dados pessoais, de acordo com a Lei
          Geral de Proteção de Dados (Lei 13.709/2018, LGPD). A responsável pelos dados é {clinic.fullName}, que você pode contatar pelo e-mail{' '}
          <a href={`mailto:${contact.email}`} className="font-semibold text-brand-700 underline">
            {contact.email}
          </a>{' '}
          ou pelo WhatsApp {contact.phone}.
        </p>

        <LegalSection title="Quais dados coletamos">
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
              <strong>No seu celular ou navegador:</strong> a sessão de login e preferências, como o tema claro ou escuro. O site não usa cookies de
              publicidade nem ferramentas de rastreamento.
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="O app Deméter App no celular">
          <p>O Deméter App (o app Android e o site instalado pela tela de início) usa as mesmas contas e os mesmos dados do site. Além disso:</p>
          <ul>
            <li>
              <strong>Lembretes de beber água:</strong> os horários e a quantidade que você escolhe ficam guardados só no seu celular. As notificações são
              criadas pelo próprio aparelho, todos os dias, mesmo sem internet. O botão "Já bebi" registra a água no seu diário, como se você registrasse
              pelo app.
            </li>
            <li>
              <strong>Aviso de consulta:</strong> um dia antes e uma hora antes de cada consulta marcada, com o horário e se é presencial ou online. O aviso é
              montado no celular a partir das suas consultas; nenhum serviço de notificações de terceiros recebe esses dados.
            </li>
            <li>
              As notificações aparecem na tela do celular e podem ser vistas por quem estiver com ele. Você pode tirar os horários na aba Água ou desligar as
              notificações nas configurações do celular a qualquer momento.
            </li>
            <li>
              <strong>Uso sem internet:</strong> o site instalado guarda uma cópia das páginas (não dos seus dados) no celular para abrir mais rápido e sem
              conexão. Uma foto que você compartilha com o app pelo celular fica guardada nele até ser usada no diário. Ao sair da conta, a sessão é apagada
              do aparelho.
            </li>
            <li>
              <strong>Atualizações do app Android:</strong> o app consulta o GitHub para saber se existe versão nova. Essa consulta não envia dados pessoais.
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="Para que usamos">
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
        </LegalSection>

        <LegalSection title="Com quem compartilhamos">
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
              <strong>GitHub:</strong> hospedagem das páginas do site e do arquivo de instalação do app Android.
            </li>
          </ul>
          <p>Também podemos compartilhar dados quando a lei ou uma autoridade exigir.</p>
        </LegalSection>

        <LegalSection title="Segurança e acesso">
          <p>
            O acesso aos dados segue regras de permissão no banco: cada paciente vê apenas os próprios dados, e só a nutricionista responsável vê as fichas que
            atende. A conexão com o site é sempre criptografada (HTTPS).
          </p>
        </LegalSection>

        <LegalSection title="Por quanto tempo guardamos">
          <p>
            Enquanto a sua conta e o acompanhamento existirem e, depois disso, pelo prazo exigido pelas normas profissionais da nutrição para o registro dos
            atendimentos. Fora desses casos, os dados são excluídos ou anonimizados a seu pedido.
          </p>
        </LegalSection>

        <LegalSection title="Seus direitos">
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
        </LegalSection>

        <LegalSection title="Mudanças nesta política">
          <p>Quando esta política mudar, a data no topo da página é atualizada. Mudanças importantes são avisadas na sua área ou por e-mail.</p>
        </LegalSection>
    </>
  )
}
