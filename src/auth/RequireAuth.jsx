import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/authContext';

export default function RequireAuth({ children }) {
  const { loading, user } = useAuth();
  const location = useLocation();
  if (loading) return <div className='p-10 text-muted-foreground'>Checking your account…</div>;
  if (!user) {
    return <Navigate to="/auth/sign-in" state={{ from: location }} replace />;
  }
  return children;
}
