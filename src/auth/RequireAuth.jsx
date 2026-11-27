import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/authContext';

export default function RequireAuth({ children }) {
  const { loading, user } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (!user) {
    return <Navigate to="/auth/sign-in" state={{ from: location }} replace />;
  }
  return children;
}
