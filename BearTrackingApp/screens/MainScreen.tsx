import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { BottomTabNavigation, TabType } from '../components/BottomTabNavigation';
import { HomeScreen } from './HomeScreen';
import { MapScreen } from './MapScreen';
import { ReportsScreen } from './ReportsScreen';
import { ProfileScreen } from './ProfileScreen';
import { AIAssistantScreen } from './AIAssistantScreen';
import { CreateAnnouncementScreen } from './CreateAnnouncementScreen';
import { useProfile } from '../contexts/ProfileContext';

export const MainScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);
  const { userRole } = useProfile();

  const handleNavigateToCreateAnnouncement = () => {
    setShowCreateAnnouncement(true);
  };

  const handleBackFromCreateAnnouncement = () => {
    setShowCreateAnnouncement(false);
  };

  const handleAnnouncementCreated = () => {
    // Anunțul a fost creat cu succes, nu e nevoie de acțiuni suplimentare
    // HomeScreen se va actualiza automat prin real-time subscription
  };

  const renderActiveScreen = () => {
    if (showCreateAnnouncement) {
      return (
        <CreateAnnouncementScreen
          onBack={handleBackFromCreateAnnouncement}
          onAnnouncementCreated={handleAnnouncementCreated}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <HomeScreen 
            onNavigateToCreateAnnouncement={handleNavigateToCreateAnnouncement}
          />
        );
      case 'map':
        return <MapScreen onBack={() => setActiveTab('home')} />;
      case 'chat':
        // Prevent access to AI Assistant for authority users
        if (userRole === 'authority') {
          return (
            <HomeScreen 
              onNavigateToCreateAnnouncement={handleNavigateToCreateAnnouncement}
            />
          );
        }
        return <AIAssistantScreen onBack={() => setActiveTab('home')} />;
      case 'reports':
        return <ReportsScreen onBack={() => setActiveTab('home')} />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return (
          <HomeScreen 
            onNavigateToCreateAnnouncement={handleNavigateToCreateAnnouncement}
          />
        );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {renderActiveScreen()}
      </View>
      {!showCreateAnnouncement && (
        <BottomTabNavigation
          activeTab={activeTab}
          onTabPress={setActiveTab}
        />
      )}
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
  },
});