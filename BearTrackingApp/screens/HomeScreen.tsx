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
import { ValidationUtils } from '../utils/validation';
import { ROLE_LABELS } from '../types/profile';

export const HomeScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const { userRole } = useRoleAccess();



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

  return (
    <View style={styles.container}>
      <Header
        centerComponent={{
          text: 'Bear Tracking App',
          style: { color: '#fff', fontSize: 20, fontWeight: 'bold' }
        }}
        backgroundColor="#2089dc"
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
              <Text h4>Bine ai venit!</Text>
              <Text style={styles.nameText}>{getDisplayName()}</Text>
              <Text style={styles.emailText}>{user?.email}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsCard}>
          <Text h4 style={[styles.cardTitle, { marginBottom: 15 }]}>Statistici rapide</Text>
          
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Rapoarte trimise</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Locații vizitate</Text>
            </View>
          </View>
        </View>

        <View style={styles.quickActionsCard}>
          <Text h4 style={[styles.cardTitle, { marginBottom: 15 }]}>Acțiuni rapide</Text>
          <Text style={styles.quickActionsText}>
            Folosește meniul de jos pentru a accesa harta și a raporta urși.
          </Text>
          <Text style={styles.quickActionsSubtext}>
            • Apasă pe "Hartă" pentru a vedea locația ta și rapoartele din zonă{'\n'}
            • Apasă pe "Rapoarte" pentru a raporta un urs sau a vedea rapoartele tale{'\n'}
            • Apasă pe "Profil" pentru a-ți gestiona informațiile personale
          </Text>
        </View>

        {profile && (
          <View style={styles.profileSummaryCard}>
            <Text h4 style={styles.cardTitle}>Rezumat profil</Text>
            <View style={styles.profileSummary}>
              <Text style={styles.profileSummaryText}>
                <Text style={styles.profileLabel}>Nume: </Text>
                {profile.full_name}
              </Text>
              <Text style={styles.profileSummaryText}>
                <Text style={styles.profileLabel}>Rol: </Text>
                {userRole ? ROLE_LABELS[userRole] : 'Utilizator'}
              </Text>
              <Text style={styles.profileSummaryText}>
                <Text style={styles.profileLabel}>Contact urgență: </Text>
                {profile.emergency_contact}
              </Text>
            </View>
          </View>
        )}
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
    backgroundColor: '#2089dc',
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
  statsCard: {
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
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2089dc',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  quickActionsCard: {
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
  quickActionsText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  quickActionsSubtext: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  profileSummaryCard: {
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
  profileSummary: {
    marginTop: 10,
  },
  profileSummaryText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  profileLabel: {
    fontWeight: '600',
    color: '#2089dc',
  },
  cardTitle: {
    marginBottom: 0,
    color: '#333',
  },
});