import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../store/adminAuthStore';

interface AdminRouteProps {
  children: ReactNode;
}

export default function AdminRoute({ children }: AdminRouteProps) {
  const { admin, token } = useAdminAuth();

  if (!token || !admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
