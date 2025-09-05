import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Icon } from 'react-native-elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfile } from '../contexts/ProfileContext';

export type TabType = 'home' | 'map' | 'chat' | 'reports' | 'profile';

interface Tab {
  key: TabType;
  title: string;
  icon: string;
  iconType?: string;
}

interface BottomTabNavigationProps {
  activeTab: TabType;
  onTabPress: (tab: TabType) => void;
}

const tabs: Tab[] = [
  {
    key: 'home',
    title: 'Acasă',
    icon: 'home',
    iconType: 'material',
  },
  {
    key: 'map',
    title: 'Hartă',
    icon: 'map',
    iconType: 'material',
  },
  {
    key: 'chat',
    title: 'Asistenta',
    icon: 'chat',
    iconType: 'material',
  },
  {
    key: 'reports',
    title: 'Rapoarte',
    icon: 'report',
    iconType: 'material',
  },
  {
    key: 'profile',
    title: 'Profil',
    icon: 'person',
    iconType: 'material',
  },
];

export const BottomTabNavigation: React.FC<BottomTabNavigationProps> = ({
  activeTab,
  onTabPress,
}) => {
  const insets = useSafeAreaInsets();
  const { userRole } = useProfile();

  // Filter out AI Assistant tab for authority users
  const visibleTabs = tabs.filter(tab => {
    if (tab.key === 'chat' && userRole === 'authority') {
      return false;
    }
    return true;
  });

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {visibleTabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onTabPress(tab.key)}
            activeOpacity={0.7}
          >
            <Icon
              name={tab.icon}
              type={tab.iconType}
              size={24}
              color={isActive ? '#666600' : '#666'}
            />
            <Text
              style={[
                styles.tabText,
                { color: isActive ? '#666600' : '#666' }
              ]}
            >
              {tab.title}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 8,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
});