import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

interface NetworkStatusIndicatorProps {
  showText?: boolean;
  style?: any;
  compact?: boolean;
}

export const NetworkStatusIndicator: React.FC<NetworkStatusIndicatorProps> = ({
  showText = true,
  style,
  compact = false,
}) => {
  const { isOnline, isLoading } = useNetworkStatus();

  if (isLoading) {
    return (
      <View style={[styles.container, compact && styles.compactContainer, style]}>
        <Ionicons name="refresh" size={compact ? 12 : 16} color="#999" />
        {showText && !compact && (
          <Text style={styles.loadingText}>Verificare...</Text>
        )}
      </View>
    );
  }

  const iconName = isOnline ? 'wifi' : 'wifi-off';
  const iconColor = isOnline ? '#30D158' : '#FF3B30';
  const statusText = isOnline ? 'Online' : 'Offline';

  return (
    <View style={[styles.container, compact && styles.compactContainer, style]}>
      <Ionicons name={iconName} size={compact ? 12 : 16} color={iconColor} />
      {showText && (
        <Text style={[
          styles.statusText,
          compact && styles.compactText,
          { color: iconColor }
        ]}>
          {compact ? (isOnline ? 'ON' : 'OFF') : statusText}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  compactContainer: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  compactText: {
    fontSize: 10,
    marginLeft: 2,
  },
  loadingText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
});