import { MessagesPage } from './pages/MessagesPage'
import { Navigate, Route, Routes } from 'react-router'
import { noApp } from './lib/nativo'
import { AdminLayout } from './components/admin/AdminLayout'
import { AppLayout } from './components/layout/AppLayout'
import { navItems } from './config/navigation'
import { RequireRole, WAITING_PATH } from './data/auth'
import { TERMS_PAGE_PATH, TermsPage } from './pages/TermsPage'
import { PRIVACY_PATH, PrivacyPage } from './pages/PrivacyPage'
import { BioimpedancePrintPage } from './pages/BioimpedancePrintPage'
import { CalendarPage } from './pages/CalendarPage'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { DiaryFeedPage } from './pages/DiaryFeedPage'
import { DietsPage } from './pages/DietsPage'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PatientAreaPage } from './pages/PatientAreaPage'
import { PatientDetailPage } from './pages/PatientDetailPage'
import { PatientsPage } from './pages/PatientsPage'
import { PlanEditorPage } from './pages/PlanEditorPage'
import { PlanPrintPage } from './pages/PlanPrintPage'
import { PlansPage } from './pages/PlansPage'
import { PreRegistrationPage } from './pages/PreRegistrationPage'
import { PresentialRegistrationPage } from './pages/PresentialRegistrationPage'
import { ProfilePage } from './pages/ProfilePage'
import { SignUpPage } from './pages/SignUpPage'
import { WaitingApprovalPage } from './pages/WaitingApprovalPage'
import { AgendaSettingsPage } from './pages/AgendaSettingsPage'
import { FinancePage } from './pages/FinancePage'
import { MaterialsPage } from './pages/MaterialsPage'
import { ReceiptPrintPage } from './pages/ReceiptPrintPage'
import { ForgotPasswordPage, NewPasswordPage } from './pages/PasswordPages'
import { InvitePage } from './pages/InvitePage'
import { AdminUsersPage } from './pages/admin/AdminAccountsPages'
import { AppInstallPage } from './pages/AppInstallPage'
import { AdminAppearancePage } from './pages/admin/AdminAppearancePage'
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage'
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage'
import { AdminSystemPage } from './pages/admin/AdminSystemPage'

export function App() {
  return (
    <Routes>
      {/* Telas abertas. */}
      {/* No app Android, abre direto no login (que leva para a área de quem já entrou). */}
      <Route index element={noApp ? <Navigate to="/login" replace /> : <LandingPage />} />
      <Route path="login" element={<LoginPage />} />
      <Route path="criar-conta" element={<SignUpPage />} />
      <Route path="app/:sistema?" element={<AppInstallPage />} />
      <Route path={WAITING_PATH.slice(1)} element={<WaitingApprovalPage />} />
      <Route path={TERMS_PAGE_PATH.slice(1)} element={<TermsPage />} />
      <Route path={PRIVACY_PATH.slice(1)} element={<PrivacyPage />} />
      {/* Endereço antigo do aceite dos termos (agora é a janela "Finalize seu cadastro", na área da paciente). */}
      <Route path="aceitar-termos" element={<Navigate to="/minha-area" replace />} />
      <Route path="pre-cadastro" element={<PreRegistrationPage />} />
      <Route path="esqueci-senha" element={<ForgotPasswordPage />} />
      <Route path="nova-senha" element={<NewPasswordPage />} />
      <Route path="convite/:codigo" element={<InvitePage />} />

      {/* Qualquer conta; cada página confere se o documento é da paciente. */}
      <Route element={<RequireRole />}>
        <Route path="impressao/plano/:planId" element={<PlanPrintPage />} />
        <Route path="impressao/bioimpedancia/:patientId/:measurementId" element={<BioimpedancePrintPage />} />
        <Route path="impressao/recibo/:entryId" element={<ReceiptPrintPage />} />
      </Route>

      <Route element={<RequireRole role="admin" />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="usuarios" element={<AdminUsersPage />} />
          <Route path="aparencia" element={<AdminAppearancePage />} />
          <Route path="sistema" element={<AdminSystemPage />} />
          <Route path="configuracoes" element={<AdminSettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      <Route element={<RequireRole role="paciente" />}>
        <Route path="minha-area" element={<PatientAreaPage />} />
      </Route>

      <Route element={<RequireRole role="nutricionista" />}>
        <Route element={<AppLayout />}>
          <Route path="painel" element={<HomePage />} />
          <Route path="pacientes" element={<PatientsPage />} />
          <Route path="diario" element={<DiaryFeedPage />} />
          <Route path="pacientes/novo" element={<PresentialRegistrationPage />} />
          <Route path="pacientes/:id" element={<PatientDetailPage />} />
          <Route path="pacientes/:id/cadastro" element={<PresentialRegistrationPage />} />
          <Route path="mensagens" element={<MessagesPage />} />
          <Route path="calendario" element={<CalendarPage />} />
          <Route path="calendario/horarios" element={<AgendaSettingsPage />} />
          <Route path="materiais" element={<MaterialsPage />} />
          <Route path="financeiro" element={<FinancePage />} />
          <Route path="dietas" element={<DietsPage />} />
          <Route path="dietas/:planId" element={<PlanEditorPage />} />
          <Route path="planos" element={<PlansPage />} />
          <Route path="planos/:planId" element={<PlanEditorPage />} />
          <Route path="perfil" element={<ProfilePage />} />
          {navItems
            .filter((item) => item.comingSoon)
            .map((item) => (
              <Route key={item.to} path={item.to} element={<ComingSoonPage title={item.label} />} />
            ))}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
