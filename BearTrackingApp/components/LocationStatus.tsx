import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Badge } from 'react-native-elements';
import { LocationPermissionStatus, LocationError } from '../types/location';

interface LocationStatusProps {
  permissionStatus: LocationPermissionStatus | null;
  error: LocationError | null;
  isWatching: boolean;
  loading: boolean;
}

export const LocationStatus: React.FC<LocationStatusProps> = ({
  permissionStatus,
  error,
  isWatching,
  loading,
}) => {
  const getStatusInfo = () => {
    if (loading) {
      return {
        text: 'Se obține locația...',
        color: '#FF9500',
        status: 'warning' as const,
      };
    }

    if (error) {
      return {
        text: 'Eroare locație',
        color: '#FF3B30',
        status: 'error' as const,
      };
    }

    if (!permissionStatus) {
      return {
        text: 'Se verifică permisiunile...',
        color: '#999900',
        status: 'primary' as const,
      };
    }

    if (!permissionStatus.granted) {
      return {
        text: 'Permisiune refuzată',
        color: '#FF3B30',
        status: 'error' as const,
      };
    }

    if (isWatching) {
      return {
        text: 'Urmărire activă',
        color: '#34C759',
        status: 'success' as const,
      };
    }

    return {
      text: 'Locație disponibilă',
      color: '#999900',
      status: 'primary' as const,
    };
  };

  const statusInfo = getStatusInfo();

  return (
    <View style={styles.container}>
      <Badge
        value={statusInfo.text}
        status={statusInfo.status}
        badgeStyle={[styles.badge, { backgroundColor: statusInfo.color }]}
        textStyle={styles.badgeText}
      />
      
      {error && (
        <Text style={styles.errorDetails}>
          {error.message}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  errorDetails: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 16,
  },
});