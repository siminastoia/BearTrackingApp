import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Button } from 'react-native-elements';
import { useProfile } from '../contexts/ProfileContext';
import { useRoleAccess } from '../hooks/useRoleAccess';
import { RoleGuard, AdminOnly, SuperAdminOnly } from '../components/RoleGuard';
import { UserRole, ROLE_LABELS } from '../types/profile';

/**
 * Exemplu de utilizare a sistemului de roluri
 * Această componentă demonstrează toate funcționalitățile implementate
 */
export const RoleSystemExample: React.FC = () => {
  const { userRole, updateUserRole, getAllUsersWithRoles } = useProfile();
  const { 
    isUser, 
    isAdmin, 
    isSuperAdmin, 
    canManageUsers, 
    canManageRoles,
    hasRoleOrHigher 
  } = useRoleAccess();

  const handleGetAllUsers = async () => {
    const result = await getAllUsersWithRoles();
    if (result.error) {
      Alert.alert('Eroare', result.error);
    } else {
      Alert.alert('Utilizatori', `Găsiți ${result.data?.length || 0} utilizatori`);
      console.log('Users:', result.data);
    }
  };

  const handlePromoteToAdmin = async (userId: string) => {
    const result = await updateUserRole(userId, 'admin');
    if (result.success) {
      Alert.alert('Succes', 'Utilizatorul a fost promovat la admin');
    } else {
      Alert.alert('Eroare', result.error || 'Nu s-a putut actualiza rolul');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Exemplu Sistem de Roluri</Text>
      
      {/* Informații despre rolul curent */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rolul tău curent</Text>
        <Text style={styles.roleText}>
          {userRole ? ROLE_LABELS[userRole] : 'Necunoscut'}
        </Text>
        
        <View style={styles.roleChecks}>
          <Text>Este User: {isUser ? '✅' : '❌'}</Text>
          <Text>Este Admin: {isAdmin ? '✅' : '❌'}</Text>
          <Text>Este SuperAdmin: {isSuperAdmin ? '✅' : '❌'}</Text>
        </View>
      </View>

      {/* Verificări de permisiuni */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Permisiuni</Text>
        <Text>Poate gestiona utilizatori: {canManageUsers ? '✅' : '❌'}</Text>
        <Text>Poate gestiona roluri: {canManageRoles ? '✅' : '❌'}</Text>
        <Text>Are rol Admin sau mai mare: {hasRoleOrHigher('admin') ? '✅' : '❌'}</Text>
      </View>

      {/* Conținut protejat pentru toți utilizatorii */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pentru toți utilizatorii</Text>
        <Button
          title="Funcție disponibilă pentru toți"
          onPress={() => Alert.alert('Info', 'Această funcție este disponibilă pentru toți')}
          buttonStyle={styles.userButton}
        />
      </View>

      {/* Conținut protejat pentru admin */}
      <AdminOnly>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Doar pentru Admin+</Text>
          <Button
            title="Vezi toți utilizatorii"
            onPress={handleGetAllUsers}
            buttonStyle={styles.adminButton}
          />
        </View>
      </AdminOnly>

      {/* Conținut protejat pentru superadmin */}
      <SuperAdminOnly>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Doar pentru SuperAdmin</Text>
          <Button
            title="Gestionează roluri"
            onPress={() => Alert.alert('Info', 'Funcție disponibilă doar pentru SuperAdmin')}
            buttonStyle={styles.superAdminButton}
          />
        </View>
      </SuperAdminOnly>

      {/* Exemplu cu RoleGuard personalizat */}
      <RoleGuard 
        allowedRoles={['admin', 'superadmin']}
        fallback={
          <View style={styles.section}>
            <Text style={styles.noAccessText}>
              Nu aveți acces la această secțiune (necesită Admin+)
            </Text>
          </View>
        }
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Secțiune Admin/SuperAdmin</Text>
          <Text>Această secțiune este vizibilă doar pentru admin și superadmin</Text>
        </View>
      </RoleGuard>

      {/* Exemplu cu verificare ierarhică */}
      <RoleGuard 
        requiredRoleOrHigher="admin"
        fallback={
          <Text style={styles.noAccessText}>
            Necesită rol Admin sau mai mare
          </Text>
        }
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Funcții Administrative</Text>
          <Text>Acces bazat pe ierarhia rolurilor</Text>
        </View>
      </RoleGuard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  roleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 10,
  },
  roleChecks: {
    gap: 5,
  },
  userButton: {
    backgroundColor: '#34C759',
    borderRadius: 8,
  },
  adminButton: {
    backgroundColor: '#FF9500',
    borderRadius: 8,
  },
  superAdminButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 8,
  },
  noAccessText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});