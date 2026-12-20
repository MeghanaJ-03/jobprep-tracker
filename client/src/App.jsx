import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AuthPage from './pages/AuthPage.jsx';

function Placeholder({ title }) {
  return (
    <div className="page">
      <h2>{title}</h2>
      <p className="muted">Coming in the next step.</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/to-apply" element={<Placeholder title="To Apply" />} />
          <Route path="/applied" element={<Placeholder title="Applied" />} />
          <Route path="/skills" element={<Placeholder title="My Skills" />} />
        </Route>

        <Route path="*" element={<Navigate to="/to-apply" replace />} />
      </Routes>
    </>
  );
}