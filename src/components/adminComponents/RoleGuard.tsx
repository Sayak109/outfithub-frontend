import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AdminAuthContext';
import { notFound } from 'next/navigation';

interface RoleGuardProps {
  allowedRoles: string[];
  children: ReactNode;
}

export default function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user || !allowedRoles.includes(user.role.title)) {
    notFound();
    return null;
  }
  return <>{children}</>;
} 