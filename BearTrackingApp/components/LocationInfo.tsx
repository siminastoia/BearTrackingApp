import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Linking, Alert } from 'react-native';
import { ListItem, Button, Text } from 'react-native-elements';
import { LocationData } from '../types/location';
import { LocationUtils } from '../utils/locationUtils';
import { LocationService } from '../services/locationService';

interface LocationInfoProps {
  location: LocationData;
  showActions?: boolean;
  onClose?: () => void;
}

export const LocationInfo: React.FC<LocationInfoProps> = ({
  location,
  showActions = true,
  onClose,
}) => {
  const [address, setAddress] = useState<string | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(false);

  useEffect(() => {
    if (location) {
      fetchAddress();
    }
  }, [location]);

  const fetchAddress = async () => {
    setLoadingAddress(true);
    try {
      const result = await LocationService.getAddressFromCoordinates(location.coords);
      setAddress(result.address);
    } catch (error) {
      console.error('Error fetching address:', error);
    } finally {
      setLoadingAddress(false);
    }
  };

  const handleOpenInMaps = () => {
    const url = LocationUtils.createGoogleMapsUrl(location.coords, 'Locația selectată');
    Linking.openURL(url).catch(() => {
      Alert.alert('Eroare', 'Nu s-a putut deschide aplicația de hărți');
    });
  };

  const handleCopyCoordinates = () => {
    // În React Native, nu avem acces direct la clipboard fără o bibliotecă suplimentară
    // Pentru moment, afișăm coordonatele într-un alert
    const coordinates = LocationUtils.formatCoordinates(location.coords);
    Alert.alert(
      'Coordonate',
      coordinates,
      [
        { text: 'OK' },
        {
          text: 'Deschide în hărți',
          onPress: handleOpenInMaps,
        },
      ]
    );
  };

  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('ro-RO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getAccuracyColor = (accuracy?: number): string => {
    if (!accuracy) return '#666';
    if (accuracy <= 10) return '#34C759'; // Verde - foarte bună
    if (accuracy <= 50) return '#FF9500'; // Portocaliu - bună
    return '#FF3B30'; // Roșu - slabă
  };

  const getAccuracyText = (accuracy?: number): string => {
    if (!accuracy) return 'Necunoscută';
    if (accuracy <= 10) return 'Foarte bună';
    if (accuracy <= 50) return 'Bună';
    return 'Slabă';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text h4 style={styles.title}>Informații locație</Text>
        {onClose && (
          <Button
            title="×"
            onPress={onClose}
            buttonStyle={styles.closeButton}
            titleStyle={styles.closeButtonText}
          />
        )}
      </View>

      <ListItem containerStyle={styles.listItem}>
        <ListItem.Content>
          <ListItem.Title>Coordonate</ListItem.Title>
          <ListItem.Subtitle style={styles.coordinates}>
            {LocationUtils.formatCoordinates(location.coords)}
          </ListItem.Subtitle>
          <ListItem.Subtitle style={styles.coordinatesDMS}>
            {LocationUtils.formatCoordinatesDMS(location.coords)}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {address && (
        <ListItem containerStyle={styles.listItem}>
          <ListItem.Content>
            <ListItem.Title>Adresa</ListItem.Title>
            <ListItem.Subtitle>{address}</ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      {loadingAddress && (
        <ListItem containerStyle={styles.listItem}>
          <ListItem.Content>
            <ListItem.Title>Adresa</ListItem.Title>
            <ListItem.Subtitle>Se încarcă...</ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      <ListItem containerStyle={styles.listItem}>
        <ListItem.Content>
          <ListItem.Title>Precizie</ListItem.Title>
          <ListItem.Subtitle>
            <Text style={{ color: getAccuracyColor(location.coords.accuracy) }}>
              {location.coords.accuracy 
                ? `${location.coords.accuracy.toFixed(0)} metri (${getAccuracyText(location.coords.accuracy)})`
                : 'Necunoscută'
              }
            </Text>
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      <ListItem containerStyle={styles.listItem}>
        <ListItem.Content>
          <ListItem.Title>Ultima actualizare</ListItem.Title>
          <ListItem.Subtitle>{formatTimestamp(location.timestamp)}</ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {location.coords.altitude !== undefined && (
        <ListItem containerStyle={styles.listItem}>
          <ListItem.Content>
            <ListItem.Title>Altitudine</ListItem.Title>
            <ListItem.Subtitle>
              {location.coords.altitude.toFixed(0)} metri
              {location.coords.altitudeAccuracy && 
                ` (±${location.coords.altitudeAccuracy.toFixed(0)}m)`
              }
            </ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      {location.coords.speed !== undefined && (
        <ListItem containerStyle={styles.listItem}>
          <ListItem.Content>
            <ListItem.Title>Viteză</ListItem.Title>
            <ListItem.Subtitle>
              {location.coords.speed > 0 
                ? LocationUtils.formatSpeed(location.coords.speed)
                : 'Staționat'
              }
            </ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      {location.coords.heading !== undefined && location.coords.heading >= 0 && (
        <ListItem containerStyle={styles.listItem}>
          <ListItem.Content>
            <ListItem.Title>Direcție</ListItem.Title>
            <ListItem.Subtitle>
              {location.coords.heading.toFixed(0)}° ({LocationUtils.formatBearing(location.coords.heading)})
            </ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      {showActions && (
        <View style={styles.actions}>
          <Button
            title="Copiază coordonatele"
            onPress={handleCopyCoordinates}
            buttonStyle={[styles.actionButton, styles.primaryButton]}
            titleStyle={styles.actionButtonText}
            icon={{
              name: 'content-copy',
              type: 'material',
              size: 16,
              color: 'white',
            }}
          />
          
          <Button
            title="Deschide în hărți"
            onPress={handleOpenInMaps}
            buttonStyle={[styles.actionButton, styles.secondaryButton]}
            titleStyle={styles.actionButtonText}
            icon={{
              name: 'map',
              type: 'material',
              size: 16,
              color: 'white',
            }}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: '#333',
    flex: 1,
  },
  closeButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 15,
    width: 30,
    height: 30,
    padding: 0,
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  listItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  coordinates: {
    fontFamily: 'monospace',
    fontSize: 14,
    color: '#007AFF',
    marginTop: 2,
  },
  coordinatesDMS: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#34C759',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});