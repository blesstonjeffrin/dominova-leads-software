import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { ErrorBoundary } from './components/feedback/ErrorBoundary'
import { useAuthInitializer } from './features/auth/hooks/useAuth'
import { ProtectedRoute } from './features/auth/components/ProtectedRoute'
import { PinVerification } from './features/auth/components/PinVerification'
import { LoginPage } from './features/auth/pages/LoginPage'
import { ChangePasswordPage } from './features/auth/pages/ChangePasswordPage'
import { AdminDashboard } from './features/dashboard/pages/AdminDashboard'
import { EmployeeDashboard } from './features/dashboard/pages/EmployeeDashboard'
import { EmployeeListPage } from './features/employees/pages/EmployeeListPage'
import { EmployeeDetailPage } from './features/employees/pages/EmployeeDetailPage'
import { EmployeeFormPage } from './features/employees/pages/EmployeeFormPage'
import { LeadDatabasePage } from './features/leads/pages/LeadDatabasePage'
import { LeadDetailPage } from './features/leads/pages/LeadDetailPage'
import { LeadImportPage } from './features/leads/pages/LeadImportPage'
import { LeadAllocationPage } from './features/leads/pages/LeadAllocationPage'
import { SamplesPage } from './features/leads/pages/SamplesPage'
import { PipelinePage } from './features/pipeline/pages/PipelinePage'
import { FollowUpPage } from './features/followups/pages/FollowUpPage'
import { DealsPage } from './features/deals/pages/DealsPage'
import { PaymentListPage } from './features/payments/pages/PaymentListPage'
import { PaymentSubmitPage } from './features/payments/pages/PaymentSubmitPage'
import { PaymentVerificationPage } from './features/payments/pages/PaymentVerificationPage'
import { ProjectListPage } from './features/projects/pages/ProjectListPage'
import { ProjectDetailPage } from './features/projects/pages/ProjectDetailPage'
import { PerformancePage } from './features/performance/pages/PerformancePage'
import { AnalyticsPage } from './features/analytics/pages/AnalyticsPage'
import { ReportsPage } from './features/reports/pages/ReportsPage'
import { NotificationsPage } from './features/notifications/pages/NotificationsPage'
import { SettingsPage } from './features/settings/pages/SettingsPage'
import { ProtectedSectionsPage } from './features/settings/pages/ProtectedSectionsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function AppRoutes() {
  useAuthInitializer()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/employees"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/employees/new"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/employees/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/leads"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <LeadDatabasePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/leads/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <LeadDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/imports"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <LeadImportPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/allocation"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <LeadAllocationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/pipeline"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PipelinePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/followups"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <FollowUpPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/deals"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DealsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/payments"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PaymentListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/payments/verify"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PaymentVerificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/projects"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ProjectListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/projects/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ProjectDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/performance"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PerformancePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/protected"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ProtectedSectionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <SettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Employee & Higher Official Base Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leads"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <LeadDatabasePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leads/:id"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <LeadDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pipeline"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <PipelinePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/followups"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <FollowUpPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/samples"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <SamplesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <PaymentSubmitPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/performance"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <PerformancePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={['employee', 'higher_official']}>
            <ChangePasswordPage />
          </ProtectedRoute>
        }
      />

      {/* Higher Official PIN-Gated Routes */}
      <Route
        path="/protected/revenue"
        element={
          <ProtectedRoute allowedRoles={['higher_official']}>
            <PinVerification section="revenue_dashboard" sectionLabel="Revenue Analytics">
              <AnalyticsPage />
            </PinVerification>
          </ProtectedRoute>
        }
      />
      <Route
        path="/protected/payments"
        element={
          <ProtectedRoute allowedRoles={['higher_official']}>
            <PinVerification section="all_payments" sectionLabel="All Payments">
              <PaymentListPage />
            </PinVerification>
          </ProtectedRoute>
        }
      />
      <Route
        path="/protected/performance"
        element={
          <ProtectedRoute allowedRoles={['higher_official']}>
            <PinVerification section="all_performance" sectionLabel="Team Performance">
              <PerformancePage />
            </PinVerification>
          </ProtectedRoute>
        }
      />
      <Route
        path="/protected/projects"
        element={
          <ProtectedRoute allowedRoles={['higher_official']}>
            <PinVerification section="projects_overview" sectionLabel="Projects Overview">
              <ProjectListPage />
            </PinVerification>
          </ProtectedRoute>
        }
      />
      <Route
        path="/protected/reports"
        element={
          <ProtectedRoute allowedRoles={['higher_official']}>
            <PinVerification section="financial_reports" sectionLabel="Financial Reports">
              <ReportsPage />
            </PinVerification>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: { fontSize: '13px' },
            }}
          />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
