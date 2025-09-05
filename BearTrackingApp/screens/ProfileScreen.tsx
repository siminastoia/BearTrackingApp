import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import {
  Header,
  Text,
  Button,
  Avatar,
  ListItem,
} from 'react-native-elements';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../contexts/ProfileContext';
import { useRoleAccess } from '../hooks/useRoleAccess';
import { ProfileEditScreen } from './ProfileEditScreen';
import { UserManagementScreen } from './UserManagementScreen';
import { ValidationUtils } from '../utils/validation';
import { ROLE_LABELS, REQUEST_AUTHORITY_LABELS } from '../types/profile';
import { SuperAdminOnly } from '../components/RoleGuard';

export const ProfileScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading, deleteProfile } = useProfile();
  const { userRole, canManageUsers } = useRoleAccess();
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showUserManagement, setShowUserManagement] = useState(false);

  const handleSignOut = async () => {
    Alert.alert(
      'Deconectare',
      'Sigur vrei să te deconectezi?',
      [
        { text: 'Anulează', style: 'cancel' },
        { 
          text: 'Deconectează', 
          style: 'destructive',
          onPress: signOut 
        },
      ]
    );
  };

  const handleDeleteProfile = async () => {
    Alert.alert(
      'Șterge profilul',
      'Sigur vrei să ștergi profilul? Această acțiune nu poate fi anulată.',
      [
        { text: 'Anulează', style: 'cancel' },
        { 
          text: 'Șterge', 
          style: 'destructive',
          onPress: async () => {
            const result = await deleteProfile();
            if (result.success) {
              Alert.alert('Succes', 'Profilul a fost șters cu succes!');
            } else {
              Alert.alert('Eroare', result.error || 'A apărut o eroare la ștergerea profilului');
            }
          }
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ro-RO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDisplayName = () => {
    if (profile?.full_name) {
      return profile.full_name;
    }
    return user?.email?.split('@')[0] || 'Utilizator';
  };

  const getAvatarTitle = () => {
    if (profile?.full_name) {
      const names = profile.full_name.split(' ');
      return names.length >= 2 
        ? `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase()
        : profile.full_name.charAt(0).toUpperCase();
    }
    return user?.email?.charAt(0).toUpperCase() || 'U';
  };

  if (showEditProfile) {
    return <ProfileEditScreen onBack={() => setShowEditProfile(false)} />;
  }

  if (showUserManagement) {
    return <UserManagementScreen onBack={() => setShowUserManagement(false)} />;
  }

  return (
    <View style={styles.container}>
      <Header
        centerComponent={{
          text: 'Profil',
          style: { color: '#fff', fontSize: 20, fontWeight: 'bold' }
        }}
        rightComponent={{
          icon: 'logout',
          color: '#fff',
          onPress: handleSignOut
        }}
        backgroundColor="#666600"
      />

      <ScrollView style={styles.content}>
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeHeader}>
            <Avatar
              size="large"
              rounded
              title={getAvatarTitle()}
              containerStyle={styles.avatar}
            />
            <View style={styles.welcomeText}>
              <Text h4>Profil utilizator</Text>
              <Text style={styles.nameText}>{getDisplayName()}</Text>
              <Text style={styles.emailText}>{user?.email}</Text>
            </View>
          </View>
        </View>

        {profile && (
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text h4 style={styles.cardTitle}>Informații profil</Text>
              <Button
                title="Editează"
                onPress={() => setShowEditProfile(true)}
                type="outline"
                buttonStyle={styles.editButton}
                titleStyle={styles.editButtonText}
                icon={{
                  name: 'edit',
                  type: 'material',
                  size: 16,
                  color: '#666600',
                }}
              />
            </View>
            
            <ListItem containerStyle={styles.listItem}>
              <ListItem.Content>
                <ListItem.Title>Nume complet</ListItem.Title>
                <ListItem.Subtitle>{profile.full_name}</ListItem.Subtitle>
              </ListItem.Content>
            </ListItem>

            <ListItem containerStyle={styles.listItem}>
              <ListItem.Content>
                <ListItem.Title>Telefon</ListItem.Title>
                <ListItem.Subtitle>
                  {ValidationUtils.formatPhoneNumber(profile.phone)}
                </ListItem.Subtitle>
              </ListItem.Content>
            </ListItem>

            {/* Hide blood group field for authority users */}
            {userRole !== 'authority' && (
              <ListItem containerStyle={styles.listItem}>
                <ListItem.Content>
                  <ListItem.Title>Grupa sanguină</ListItem.Title>
                  <ListItem.Subtitle>{profile.blood_type}</ListItem.Subtitle>
                </ListItem.Content>
              </ListItem>
            )}

            <ListItem containerStyle={styles.listItem}>
              <ListItem.Content>
                <ListItem.Title>Persoană de contact</ListItem.Title>
                <ListItem.Subtitle>{profile.emergency_contact}</ListItem.Subtitle>
              </ListItem.Content>
            </ListItem>

            <ListItem containerStyle={styles.listItem}>
              <ListItem.Content>
                <ListItem.Title>Rol</ListItem.Title>
                <ListItem.Subtitle>
                  <Text style={[
                    styles.roleText,
                    userRole === 'authority' && styles.authorityRole,
                    userRole === 'basic' && styles.basicRole,
                  ]}>
                    {userRole ? ROLE_LABELS[userRole] : 'Utilizator de bază'}
                  </Text>
                </ListItem.Subtitle>
              </ListItem.Content>
            </ListItem>

            <ListItem containerStyle={styles.listItem}>
              <ListItem.Content>
                <ListItem.Title>Cerere autoritate</ListItem.Title>
                <ListItem.Subtitle>
                  <Text style={[
                    styles.requestAuthorityText,
                    profile.request_authority === 'Da' && styles.requestAuthorityYes,
                    profile.request_authority === 'Nu' && styles.requestAuthorityNo,
                  ]}>
                    {profile.request_authority ? REQUEST_AUTHORITY_LABELS[profile.request_authority] : 'Nu'}
                  </Text>
                </ListItem.Subtitle>
              </ListItem.Content>
            </ListItem>
          </View>
        )}

        <View style={styles.infoCard}>
          <Text h4 style={[styles.cardTitle, { marginBottom: 15 }]}>Informații cont</Text>
          
          <ListItem containerStyle={styles.listItem}>
            <ListItem.Content>
              <ListItem.Title>Email</ListItem.Title>
              <ListItem.Subtitle>{user?.email}</ListItem.Subtitle>
            </ListItem.Content>
          </ListItem>

          <ListItem containerStyle={styles.listItem}>
            <ListItem.Content>
              <ListItem.Title>Cont creat</ListItem.Title>
              <ListItem.Subtitle>
                {user?.created_at ? formatDate(user.created_at) : 'N/A'}
              </ListItem.Subtitle>
            </ListItem.Content>
          </ListItem>

          <ListItem containerStyle={styles.listItem}>
            <ListItem.Content>
              <ListItem.Title>Email confirmat</ListItem.Title>
              <ListItem.Subtitle>
                {user?.email_confirmed_at ? 'Da' : 'Nu'}
              </ListItem.Subtitle>
            </ListItem.Content>
          </ListItem>
        </View>

        <View style={styles.actionsCard}>
          <Text h4 style={[styles.cardTitle, { marginBottom: 15 }]}>Acțiuni</Text>
          
          <SuperAdminOnly>
            <Button
              title="Gestionează utilizatori"
              onPress={() => setShowUserManagement(true)}
              buttonStyle={styles.manageUsersButton}
              titleStyle={styles.manageUsersButtonText}
              icon={{
                name: 'people',
                type: 'material',
                size: 20,
                color: 'white',
              }}
              containerStyle={{ marginBottom: 10 }}
            />
          </SuperAdminOnly>
          
          {profile && (
            <Button
              title="Șterge profilul"
              onPress={handleDeleteProfile}
              buttonStyle={styles.deleteButton}
              titleStyle={styles.deleteButtonText}
              icon={{
                name: 'delete',
                type: 'material',
                size: 20,
                color: 'white',
              }}
              containerStyle={{ marginBottom: 10 }}
            />
          )}
          
          <Button
            title="Deconectează-te"
            onPress={handleSignOut}
            buttonStyle={styles.signOutButton}
            titleStyle={styles.signOutButtonText}
            icon={{
              name: 'logout',
              type: 'material',
              size: 20,
              color: 'white',
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 10,
    paddingBottom: 20,
  },
  welcomeCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  welcomeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#666600',
    marginRight: 15,
  },
  welcomeText: {
    flex: 1,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 2,
  },
  emailText: {
    color: '#666',
    fontSize: 14,
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionsCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 20,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    marginBottom: 0,
    color: '#333',
    flex: 1,
  },
  editButton: {
    borderColor: '#666600',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editButtonText: {
    color: '#666600',
    fontSize: 12,
    marginLeft: 4,
  },
  listItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  roleText: {
    fontWeight: '600',
    fontSize: 14,
  },
  authorityRole: {
    color: '#007AFF',
  },
  basicRole: {
    color: '#34C759',
  },
  requestAuthorityText: {
    fontWeight: '600',
    fontSize: 14,
  },
  requestAuthorityYes: {
    color: '#FF9500',
  },
  requestAuthorityNo: {
    color: '#8E8E93',
  },
  manageUsersButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
  },
  manageUsersButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    paddingVertical: 12,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  signOutButton: {
    backgroundColor: '#666',
    borderRadius: 8,
    paddingVertical: 12,
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});