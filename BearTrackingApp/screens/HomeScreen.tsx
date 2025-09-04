import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {
  Header,
  Text,
  Button,
  Avatar,
  ListItem,
} from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../contexts/ProfileContext';
import { useRoleAccess } from '../hooks/useRoleAccess';
import { ValidationUtils } from '../utils/validation';
import { ROLE_LABELS } from '../types/profile';
import { Announcement } from '../types/announcement';
import { AnnouncementService } from '../services/announcementService';
import { AnnouncementCard } from '../components/AnnouncementCard';

interface HomeScreenProps {
  onNavigateToCreateAnnouncement?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToCreateAnnouncement
}) => {
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const { userRole, isBasic, isAuthority } = useRoleAccess();
  
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Încarcă anunțurile
  const loadAnnouncements = useCallback(async () => {
    try {
      const data = await AnnouncementService.getAnnouncements();
      setAnnouncements(data);
    } catch (error) {
      console.error('Error loading announcements:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh anunțuri
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadAnnouncements();
    setRefreshing(false);
  }, [loadAnnouncements]);

  // Șterge anunț
  const handleDeleteAnnouncement = useCallback(async (announcementId: string) => {
    try {
      await AnnouncementService.deleteAnnouncement(announcementId);
      // Reîncarcă anunțurile după ștergere
      await loadAnnouncements();
    } catch (error) {
      console.error('Error deleting announcement:', error);
      Alert.alert('Eroare', 'Nu s-a putut șterge anunțul. Te rugăm să încerci din nou.');
    }
  }, [loadAnnouncements]);

  // Încarcă anunțurile la mount
  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  // Abonează-te la schimbări în timp real
  useEffect(() => {
    const subscription = AnnouncementService.subscribeToAnnouncements((updatedAnnouncements) => {
      setAnnouncements(updatedAnnouncements);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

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
        rightComponent={
          isAuthority ? {
            icon: 'add',
            color: '#fff',
            onPress: onNavigateToCreateAnnouncement,
          } : undefined
        }
        backgroundColor="#666600"
      />

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#666600']}
            tintColor="#666600"
          />
        }
      >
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

        {/* Secțiunea de anunțuri - PRIMA pentru utilizatorii Basic */}
        <View style={styles.announcementsSection}>
          <View style={styles.announcementsHeader}>
            <Text h4 style={styles.cardTitle}>Anunțuri</Text>
            {isAuthority && (
              <Button
                title="Creează anunț"
                onPress={onNavigateToCreateAnnouncement}
                buttonStyle={styles.createButton}
                titleStyle={styles.createButtonText}
                icon={
                  <Ionicons 
                    name="add" 
                    size={16} 
                    color="#fff" 
                    style={{ marginRight: 5 }}
                  />
                }
              />
            )}
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Se încarcă anunțurile...</Text>
            </View>
          ) : announcements.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="megaphone-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>Nu există anunțuri momentan</Text>
              <Text style={styles.emptySubtext}>
                {isAuthority 
                  ? 'Creează primul anunț pentru comunitate!'
                  : 'Anunțurile vor apărea aici când vor fi publicate.'
                }
              </Text>
            </View>
          ) : (
            <View style={styles.announcementsList}>
              {announcements.map((announcement) => (
                <AnnouncementCard
                  key={announcement.id}
                  announcement={announcement}
                  onDelete={handleDeleteAnnouncement}
                  canDelete={isAuthority}
                />
              ))}
            </View>
          )}
        </View>

        {/* Acțiuni rapide - A DOUA pentru utilizatorii Basic */}
        {!userRole || userRole !== 'authority' ? (
          <View style={styles.quickActionsCard}>
            <Text h4 style={[styles.cardTitle, { marginBottom: 15 }]}>Acțiuni rapide</Text>
            <Text style={styles.quickActionsText}>
              Folosește meniul de jos pentru a naviga prin aplicație.
            </Text>
            <Text style={styles.quickActionsSubtext}>
              • Apasă pe "Hartă" pentru a vedea locația ta și rapoartele din zonă{'\n'}
              • Apasă pe "Asistenta" pentru asistentul AI de siguranță în natură{'\n'}
              • Apasă pe "Rapoarte" pentru a raporta un urs sau a vedea rapoartele tale{'\n'}
              • Apasă pe "Profil" pentru a-ți gestiona informațiile personale
            </Text>
          </View>
        ) : null}

        {/* Asistent de siguranță - A TREIA pentru utilizatorii Basic */}
        {isBasic && (
          <View style={styles.aiAssistantCard}>
            <Text h4 style={[styles.cardTitle, { marginBottom: 15 }]}>Asistent de siguranță</Text>
            <Text style={styles.aiAssistantText}>
              Ai întrebări despre siguranța în natură? Asistentul nostru AI te poate ajuta cu sfaturi despre întâlnirile cu animale sălbatice.
            </Text>
            <Text style={styles.aiAssistantHint}>
              💡 Accesează asistentul AI din tab-ul "Asistenta" din meniul de jos!
            </Text>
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

  cardTitle: {
    marginBottom: 0,
    color: '#333',
  },
  aiAssistantCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  aiAssistantText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
  aiAssistantHint: {
    fontSize: 14,
    color: '#666600',
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#666600',
  },
  
  // Stiluri pentru anunțuri
  announcementsSection: {
    marginTop: 10,
  },
  announcementsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  createButton: {
    backgroundColor: '#666600',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  announcementsList: {
    // Container pentru lista de anunțuri
  },
});