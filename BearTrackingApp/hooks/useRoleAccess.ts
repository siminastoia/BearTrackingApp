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
    isBasic: userRole === 'basic',
    isAuthority: userRole === 'authority',
    
    // Funcții utilitare
    hasRole: (role: UserRole) => userRole === role,
    hasRoleOrHigher: (role: UserRole) => hasRoleOrHigher(role),
    
    // Verificări pentru funcționalități specifice
    canCreateReports: userRole === 'authority',
    canViewOfficialReports: userRole === 'authority',
    canManageUsers: false, // Nu avem admin în schema actuală
    canManageRoles: false, // Nu avem superadmin în schema actuală
  };
};