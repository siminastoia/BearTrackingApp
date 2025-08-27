import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useProfile } from '../contexts/ProfileContext';
import { useRoleAccess } from '../hooks/useRoleAccess';
import { UserRole, USER_ROLES, ROLE_LABELS } from '../types/profile';

interface UserWithRole {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

interface UserManagementScreenProps {
  onBack?: () => void;
}

export const UserManagementScreen: React.FC<UserManagementScreenProps> = ({ onBack }) => {
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  
  const { getAllUsersWithRoles, updateUserRole } = useProfile();
  const { canManageRoles } = useRoleAccess();

  const loadUsers = async () => {
    try {
      const result = await getAllUsersWithRoles();
      
      if (result.error) {
        Alert.alert('Eroare', result.error);
        return;
      }

      if (result.data) {
        setUsers(result.data);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      Alert.alert('Eroare', 'Nu s-au putut încărca utilizatorii');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (canManageRoles) {
      loadUsers();
    } else {
      setLoading(false);
    }
  }, [canManageRoles]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (updatingUserId) return; // Prevent multiple simultaneous updates

    Alert.alert(
      'Confirmare',
      `Sunteți sigur că doriți să schimbați rolul acestui utilizator la "${ROLE_LABELS[newRole]}"?`,
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Confirmă',
          onPress: async () => {
            setUpdatingUserId(userId);
            
            try {
              const result = await updateUserRole(userId, newRole);
              
              if (result.success) {
                // Update local state
                setUsers(prevUsers =>
                  prevUsers.map(user =>
                    user.id === userId ? { ...user, role: newRole } : user
                  )
                );
                Alert.alert('Succes', 'Rolul a fost actualizat cu succes');
              } else {
                Alert.alert('Eroare', result.error || 'Nu s-a putut actualiza rolul');
              }
            } catch (error) {
              console.error('Error updating role:', error);
              Alert.alert('Eroare', 'Eroare neașteptată la actualizarea rolului');
            } finally {
              setUpdatingUserId(null);
            }
          },
        },
      ]
    );
  };

  const renderUserItem = ({ item }: { item: UserWithRole }) => (
    <View style={styles.userItem}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.full_name || 'Nume necunoscut'}</Text>
        <Text style={styles.userDate}>
          Înregistrat: {new Date(item.created_at).toLocaleDateString('ro-RO')}
        </Text>
      </View>
      
      <View style={styles.roleContainer}>
        <Text style={styles.roleLabel}>Rol:</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={item.role}
            style={styles.rolePicker}
            onValueChange={(newRole: UserRole) => {
              if (newRole !== item.role) {
                handleRoleChange(item.id, newRole);
              }
            }}
            enabled={!updatingUserId}
          >
            {USER_ROLES.map(role => (
              <Picker.Item
                key={role}
                label={ROLE_LABELS[role]}
                value={role}
              />
            ))}
          </Picker>
          {updatingUserId === item.id && (
            <ActivityIndicator
              size="small"
              color="#007AFF"
              style={styles.updateIndicator}
            />
          )}
        </View>
      </View>
    </View>
  );

  if (!canManageRoles) {
    return (
      <View style={styles.container}>
        <View style={styles.noAccessContainer}>
          <Text style={styles.noAccessText}>
            Nu aveți permisiunea să accesați această pagină
          </Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Se încarcă utilizatorii...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          {onBack && (
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <Text style={styles.backButtonText}>← Înapoi</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.title}>Gestionare Utilizatori</Text>
        <Text style={styles.subtitle}>
          Gestionați rolurile utilizatorilor din aplicație
        </Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={renderUserItem}
        style={styles.usersList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nu s-au găsit utilizatori</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTop: {
    marginBottom: 10,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  usersList: {
    flex: 1,
    padding: 15,
  },
  userItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userInfo: {
    marginBottom: 15,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  userDate: {
    fontSize: 14,
    color: '#666',
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  rolePicker: {
    width: 150,
    height: 40,
  },
  updateIndicator: {
    marginLeft: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  noAccessContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noAccessText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});