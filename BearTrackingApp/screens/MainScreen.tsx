import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { BottomTabNavigation, TabType } from '../components/BottomTabNavigation';
import { HomeScreen } from './HomeScreen';
import { MapScreen } from './MapScreen';
import { ReportsScreen } from './ReportsScreen';
import { ProfileScreen } from './ProfileScreen';

export const MainScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('home');

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'map':
        return <MapScreen onBack={() => setActiveTab('home')} />;
      case 'reports':
        return <ReportsScreen onBack={() => setActiveTab('home')} />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {renderActiveScreen()}
      </View>
      <BottomTabNavigation
        activeTab={activeTab}
        onTabPress={setActiveTab}
      />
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