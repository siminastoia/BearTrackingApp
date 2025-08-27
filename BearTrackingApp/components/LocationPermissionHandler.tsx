import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, Linking, Platform } from 'react-native';
import { Button } from 'react-native-elements';
import { useLocation } from '../hooks/useLocation';
import { LocationPermissionStatus } from '../types/location';

interface LocationPermissionHandlerProps {
  children: React.ReactNode;
  showPermissionUI?: boolean;
  onPermissionGranted?: () => void;
  onPermissionDenied?: () => void;
}

export const LocationPermissionHandler: React.FC<LocationPermissionHandlerProps> = ({
  children,
  showPermissionUI = true,
  onPermissionGranted,
  onPermissionDenied,
}) => {
  const { permissionStatus, requestPermission } = useLocation();
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    if (permissionStatus?.granted && onPermissionGranted) {
      onPermissionGranted();
    } else if (permissionStatus?.status === 'denied' && onPermissionDenied) {
      onPermissionDenied();
    }
  }, [permissionStatus, onPermissionGranted, onPermissionDenied]);

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    try {
      const result = await requestPermission();
      if (!result && permissionStatus?.canAskAgain === false) {
        showSettingsAlert();
      }
    } finally {
      setIsRequesting(false);
    }
  };

  const showSettingsAlert = () => {
    Alert.alert(
      'Permisiune necesară',
      'Pentru a folosi funcționalitățile de locație, te rugăm să acorzi permisiunea din setările aplicației.',
      [
        {
          text: 'Anulează',
          style: 'cancel',
        },
        {
          text: 'Deschide setările',
          onPress: () => {
            if (Platform.OS === 'ios') {
              Linking.openURL('app-settings:');
            } else {
              Linking.openSettings();
            }
          },
        },
      ]
    );
  };

  const getPermissionMessage = (): string => {
    if (!permissionStatus) {
      return 'Se verifică permisiunile...';
    }

    switch (permissionStatus.status) {
      case 'undetermined':
        return 'Pentru a folosi funcționalitățile de locație, aplicația are nevoie de permisiunea pentru locație.';
      case 'denied':
        return permissionStatus.canAskAgain
          ? 'Permisiunea pentru locație a fost refuzată. Te rugăm să o acorzi pentru a continua.'
          : 'Permisiunea pentru locație a fost refuzată permanent. Te rugăm să o activezi din setările aplicației.';
      case 'granted':
        return 'Permisiunea pentru locație este acordată.';
      default:
        return 'Status necunoscut al permisiunii.';
    }
  };

  const getButtonText = (): string => {
    if (!permissionStatus) {
      return 'Se încarcă...';
    }

    if (permissionStatus.canAskAgain) {
      return 'Acordă permisiunea';
    } else {
      return 'Deschide setările';
    }
  };

  const shouldShowButton = (): boolean => {
    return permissionStatus?.status !== 'granted';
  };

  // Dacă permisiunea este acordată, afișează copiii
  if (permissionStatus?.granted) {
    return <>{children}</>;
  }

  // Dacă nu trebuie să afișăm UI-ul pentru permisiuni, afișează copiii oricum
  if (!showPermissionUI) {
    return <>{children}</>;
  }

  // Afișează UI-ul pentru cererea permisiunii
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>📍</Text>
        <Text style={styles.title}>Permisiune pentru locație</Text>
        <Text style={styles.message}>{getPermissionMessage()}</Text>
        
        {shouldShowButton() && (
          <Button
            title={getButtonText()}
            onPress={permissionStatus?.canAskAgain ? handleRequestPermission : showSettingsAlert}
            loading={isRequesting}
            disabled={isRequesting || !permissionStatus}
            buttonStyle={styles.button}
            titleStyle={styles.buttonText}
          />
        )}
        
        <Text style={styles.helpText}>
          Această permisiune este necesară pentru:
        </Text>
        <View style={styles.featuresList}>
          <Text style={styles.featureItem}>• Afișarea poziției tale pe hartă</Text>
          <Text style={styles.featureItem}>• Urmărirea locației în timp real</Text>
          <Text style={styles.featureItem}>• Calcularea distanțelor</Text>
          <Text style={styles.featureItem}>• Funcționalități de navigație</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    maxWidth: 350,
    width: '100%',
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 32,
    paddingVertical: 12,
    marginBottom: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  helpText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '500',
  },
  featuresList: {
    alignSelf: 'stretch',
  },
  featureItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    lineHeight: 18,
  },
});