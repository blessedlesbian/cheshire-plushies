import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Carregando } from './Estados.jsx';

export default function RotaProtegida({ children, admin = false }) {
  const { usuario, carregando, ehAdmin } = useAuth();
  const local = useLocation();

  if (carregando) return <main><Carregando /></main>;
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  if (admin && !ehAdmin) return <Navigate to="/" replace />;
  return children;
}
