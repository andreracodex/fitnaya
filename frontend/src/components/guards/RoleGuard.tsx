import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/components/providers/AuthProvider';
import type { UserRole } from '@/types/api';

export function RoleGuard({
  allowed,
  children,
}: {
  allowed: UserRole[];
  children: ReactNode;
}) {
  const { user, hasRole } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!hasRole(allowed)) {
    const home =
      user.role === 'super_admin'
        ? '/superadmin'
        : user.role === 'owner'
          ? '/owner'
          : user.role === 'staff'
            ? '/staff'
            : user.role === 'trainer'
              ? '/trainer'
              : '/member';
    return <Navigate to={home} replace />;
  }

  return <>{children}</>;
}
