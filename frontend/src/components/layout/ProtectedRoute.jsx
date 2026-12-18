import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from '../Logo.jsx';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, booting } = useAuth();
  const loc = useLocation();
  if (booting) {
    return <div className="auth-wrap"><Logo size="lg" /><div className="spinner" style={{ marginTop: 20, color: 'var(--primary-2)' }} /></div>;
  }
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return children;
}
