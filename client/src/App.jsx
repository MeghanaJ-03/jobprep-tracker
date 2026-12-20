import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AuthPage from './pages/AuthPage.jsx';
import JobListPage from './pages/JobListPage.jsx';
import JobFormPage from './pages/JobFormPage.jsx';
import JobDetailPage from './pages/JobDetailPage.jsx';
import SkillsPage from './pages/SkillsPage.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/to-apply" element={<JobListPage key="to-apply" mode="to-apply" />} />
          <Route path="/applied" element={<JobListPage key="applied" mode="applied" />} />
          <Route path="/jobs/new" element={<JobFormPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/jobs/:id/edit" element={<JobFormPage />} />
          <Route path="/skills" element={<SkillsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/to-apply" replace />} />
      </Routes>
    </>
  );
}