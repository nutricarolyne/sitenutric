import { LegalLink } from '../components/legal/LegalLink'
import { LegalPage, LegalSection } from '../components/legal/LegalPage'
import { clinic } from '../config/clinic'
import { contact } from '../config/site'

// Termos e condições (rascunho de 30/11/2026, a revisar pela Carolyne e, se possível, por advogado).
// Descreve só o que o site faz de fato. Ao mudar o texto de forma importante, trocar TERMOS_VERSAO em data/nuvem.ts
// para registrar o novo aceite, e atualizar a data abaixo.
export const TERMS_PAGE_PATH = '/termos'
export const TERMS_UPDATED = '30 de novembro de 2026'

export function TermsPage() {
  return (
    <LegalPage title="Termos e condições" updatedAt={TERMS_UPDATED}>
      <TermsContent />
    </LegalPage>
  )
}

/** Texto dos termos: na página /termos e na janela que abre no login e no cadastro. */
export function TermsContent() {
  return (
    <>
      <p>
        Estes termos valem para o uso do site e do app de {clinic.fullName}, nutricionista ({clinic.crn}). Ao criar a sua conta ou usar a área da paciente,
        você concorda com eles. Leia também a{' '}
        <LegalLink doc="privacidade" className="font-semibold text-brand-700 underline">
          política de privacidade
        </LegalLink>
        , que explica como os seus dados são tratados.
      </p>

      <LegalSection title="1. O que o site oferece">
        <ul>
          <li>Informações sobre o atendimento e o agendamento de consultas com a nutricionista.</li>
          <li>Questionário pré-consulta, enviado antes do primeiro atendimento.</li>
          <li>Área da paciente, no site e no app, com plano alimentar, consultas, evolução, diário alimentar e mensagens.</li>
          <li>Estimativa de nutrientes pela foto do prato, quando essa função estiver ligada.</li>
        </ul>
      </LegalSection>

      <LegalSection title="2. Cadastro e conta">
        <ul>
          <li>Informe dados verdadeiros e mantenha-os atualizados. Eles são usados no seu atendimento.</li>
          <li>Você pode entrar com e-mail e senha ou com a sua conta do Google. A senha é pessoal: não a compartilhe.</li>
          <li>A conta é individual. Avise a nutricionista se perceber algum acesso que não foi seu.</li>
          <li>Ao criar a conta pelo site, abre-se uma ficha de pré-cadastro. O acompanhamento começa quando a nutricionista confirma o atendimento.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Atendimento nutricional">
        <ul>
          <li>As orientações, os planos alimentares e os materiais são feitos para você e não substituem a consulta.</li>
          <li>O site não é um canal de urgência. Em caso de mal-estar ou emergência, procure um serviço de saúde.</li>
          <li>As mensagens pela área da paciente são respondidas pela nutricionista conforme a disponibilidade dela.</li>
          <li>Datas, remarcações e cancelamentos de consultas seguem o que for combinado com a nutricionista.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Estimativa pela foto do prato">
        <p>
          A análise da foto é feita por inteligência artificial (Google Gemini) e é sempre uma estimativa, que pode errar. Ela não é um valor exato e não
          substitui a orientação da nutricionista. Não fotografe pessoas nem documentos.
        </p>
      </LegalSection>

      <LegalSection title="5. Uso do conteúdo">
        <p>
          Planos alimentares, materiais e textos do site são para o seu uso pessoal. Não é permitido copiar, vender ou distribuir esse conteúdo sem autorização
          da nutricionista.
        </p>
      </LegalSection>

      <LegalSection title="6. Uso adequado">
        <p>
          Não use o site para enviar conteúdo ofensivo, falso ou de terceiros sem autorização, nem para tentar acessar dados de outras pessoas. A conta pode ser
          bloqueada em caso de uso indevido.
        </p>
      </LegalSection>

      <LegalSection title="7. Disponibilidade">
        <p>
          O site pode ficar fora do ar por manutenção ou por falhas dos serviços que ele usa. Nesses casos, fale com a nutricionista pelo WhatsApp{' '}
          {contact.phone}.
        </p>
      </LegalSection>

      <LegalSection title="8. Mudanças nestes termos">
        <p>Quando estes termos mudarem de forma importante, a data no topo é atualizada e você será convidada a aceitar a nova versão no próximo acesso.</p>
      </LegalSection>

      <LegalSection title="9. Contato">
        <p>
          Dúvidas sobre estes termos:{' '}
          <a href={`mailto:${contact.email}`} className="font-semibold text-brand-700 underline">
            {contact.email}
          </a>{' '}
          ou WhatsApp {contact.phone}.
        </p>
      </LegalSection>
    </>
  )
}
