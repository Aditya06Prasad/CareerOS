import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from './components/common/ToastContainer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';
import { StudentResumePage } from './pages/student/StudentResumePage';
import { StudentJobsPage } from './pages/student/StudentJobsPage';
import { StudentApplicationsPage } from './pages/student/StudentApplicationsPage';
import { StudentSkillsPage } from './pages/student/StudentSkillsPage';
import { StudentAssistantPage } from './pages/student/StudentAssistantPage';
import { RecruiterDashboardPage } from './pages/recruiter/RecruiterDashboardPage';
import { RecruiterProfilePage } from './pages/recruiter/RecruiterProfilePage';
import { RecruiterJobsPage } from './pages/recruiter/RecruiterJobsPage';
import { RecruiterCandidatesPage } from './pages/recruiter/RecruiterCandidatesPage';
import { RecruiterApplicationsPage } from './pages/recruiter/RecruiterApplicationsPage';
import { RecruiterAnalyticsPage } from './pages/recruiter/RecruiterAnalyticsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminRecruitersPage } from './pages/admin/AdminRecruitersPage';
import { AdminJobsPage } from './pages/admin/AdminJobsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminMonitoringPage } from './pages/admin/AdminMonitoringPage';

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboardPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
              <Route path="resume" element={<StudentResumePage />} />
              <Route path="jobs" element={<StudentJobsPage />} />
              <Route path="applications" element={<StudentApplicationsPage />} />
              <Route path="skills" element={<StudentSkillsPage />} />
              <Route path="assistant" element={<StudentAssistantPage />} />
            </Route>

            {/* Recruiter Routes */}
            <Route
              path="/recruiter"
              element={
                <ProtectedRoute allowedRoles={['recruiter']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<RecruiterDashboardPage />} />
              <Route path="profile" element={<RecruiterProfilePage />} />
              <Route path="jobs" element={<RecruiterJobsPage />} />
              <Route path="candidates" element={<RecruiterCandidatesPage />} />
              <Route path="applications" element={<RecruiterApplicationsPage />} />
              <Route path="analytics" element={<RecruiterAnalyticsPage />} />
            </Route>

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="recruiters" element={<AdminRecruitersPage />} />
              <Route path="jobs" element={<AdminJobsPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="monitoring" element={<AdminMonitoringPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
