import React from 'react';
import { useRoleAccess } from '../hooks/useRoleAccess';
import { UserRole } from '../types/profile';

interface RoleGuardProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  requiredRoleOrHigher?: UserRole;
  allowedRoles?: UserRole[];
  fallback?: React.ReactNode;
}

/**
 * Componentă pentru afișarea condițională a conținutului bazat pe rolul utilizatorului
 */
export const RoleGuard: React.FC<RoleGuardProps> = ({
  children,
  requiredRole,
  requiredRoleOrHigher,
  allowedRoles,
  fallback = null,
}) => {
  const { userRole, hasRole, hasRoleOrHigher } = useRoleAccess();

  // Dacă nu avem rol, nu afișăm nimic
  if (!userRole) {
    return <>{fallback}</>;
  }

  // Verificare pentru rol exact
  if (requiredRole && !hasRole(requiredRole)) {
    return <>{fallback}</>;
  }

  // Verificare pentru rol sau mai mare
  if (requiredRoleOrHigher && !hasRoleOrHigher(requiredRoleOrHigher)) {
    return <>{fallback}</>;
  }

  // Verificare pentru lista de roluri permise
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

// Componente specializate pentru roluri specifice
export const AuthorityOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleGuard requiredRole="authority" fallback={fallback}>
    {children}
  </RoleGuard>
);

export const BasicOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleGuard requiredRole="basic" fallback={fallback}>
    {children}
  </RoleGuard>
);

// Păstrăm SuperAdminOnly pentru compatibilitate, dar va returna întotdeauna fallback
// deoarece rolul 'superadmin' nu mai există în schema actuală
export const SuperAdminOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <>{fallback}</>
);