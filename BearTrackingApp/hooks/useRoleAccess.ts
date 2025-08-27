import { useProfile } from '../contexts/ProfileContext';
import { UserRole } from '../types/profile';

/**
 * Hook pentru gestionarea accesului bazat pe roluri
 */
export const useRoleAccess = () => {
  const { userRole, hasRoleOrHigher } = useProfile();

  return {
    userRole,
    
    // Verificări de rol specifice
    isUser: userRole === 'user',
    isAdmin: userRole === 'admin',
    isSuperAdmin: userRole === 'superadmin',
    
    // Verificări ierarhice
    canAccessAdminFeatures: hasRoleOrHigher('admin'),
    canAccessSuperAdminFeatures: hasRoleOrHigher('superadmin'),
    
    // Funcții utilitare
    hasRole: (role: UserRole) => userRole === role,
    hasRoleOrHigher: (role: UserRole) => hasRoleOrHigher(role),
    
    // Verificări pentru funcționalități specifice
    canManageUsers: hasRoleOrHigher('admin'),
    canManageRoles: hasRoleOrHigher('superadmin'),
    canViewReports: hasRoleOrHigher('admin'),
    canManageAuthorities: hasRoleOrHigher('superadmin'),
  };
};