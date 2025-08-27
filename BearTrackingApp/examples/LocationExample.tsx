import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Text } from 'react-native-elements';
import { 
  useLocation, 
  LocationPermissionHandler, 
  LocationInfo,
  LocationUtils,
  MapViewComponent 
} from '../location';

/**
 * Exemplu de utilizare a funcționalităților de locație
 * Acest component demonstrează cum să folosești sistemul de locație
 */
export const LocationExample: React.FC = () => {
  const [showMap, setShowMap] = useState(false);
  const [showLocationInfo, setShowLocationInfo] = useState(false);
  
  const {
    location,
    loading,
    error,
    permissionStatus,
    requestPermission,
    getCurrentLocation,
    watchLocation,
    stopWatching,
    isWatching,
  } = useLocation();

  // Exemplu: Obținerea automată a locației la mount
  useEffect(() => {
    const initializeLocation = async () => {
      if (permissionStatus?.granted) {
        await getCurrentLocation();
      }
    };
    
    initializeLocation();
  }, [permissionStatus?.granted]);

  // Exemplu: Gestionarea cererii de permisiune
  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    if (granted) {
      Alert.alert('Succes', 'Permisiunea a fost acordată!');
      await getCurrentLocation();
    } else {
      Alert.alert('Eroare', 'Permisiunea a fost refuzată');
    }
  };

  // Exemplu: Calcularea distanței către un punct fix
  const calculateDistanceToPoint = () => {
    if (!location) {
      Alert.alert('Eroare', 'Locația curentă nu este disponibilă');
      return;
    }

    // Coordonate București (exemplu)
    const targetPoint = {
      latitude: 44.4268,
      longitude: 26.1025,
    };

    const distance = LocationUtils.calculateDistance(location.coords, targetPoint);
    const bearing = LocationUtils.calculateBearing(location.coords, targetPoint);
    const direction = LocationUtils.formatBearing(bearing);

    Alert.alert(
      'Distanța către București',
      `Distanța: ${LocationUtils.formatDistance(distance)}\nDirecția: ${direction} (${bearing.toFixed(0)}°)`
    );
  };

  // Exemplu: Formatarea și afișarea coordonatelor
  const showCoordinateFormats = () => {
    if (!location) {
      Alert.alert('Eroare', 'Locația curentă nu este disponibilă');
      return;
    }

    const decimal = LocationUtils.formatCoordinates(location.coords);
    const dms = LocationUtils.formatCoordinatesDMS(location.coords);
    
    Alert.alert(
      'Formate Coordonate',
      `Decimal: ${decimal}\nDMS: ${dms}`
    );
  };

  // Exemplu: Deschiderea în Google Maps
  const openInGoogleMaps = () => {
    if (!location) {
      Alert.alert('Eroare', 'Locația curentă nu este disponibilă');
      return;
    }

    const url = LocationUtils.createGoogleMapsUrl(location.coords, 'Locația mea');
    Alert.alert(
      'Deschide în Google Maps',
      `URL: ${url}`,
      [
        { text: 'Anulează' },
        { text: 'Deschide', onPress: () => console.log('Ar deschide:', url) }
      ]
    );
  };

  if (showMap) {
    return (
      <View style={styles.container}>
        <MapViewComponent
          showCurrentLocation={true}
          followUser={isWatching}
          onLocationChange={(loc) => console.log('Locația s-a schimbat:', loc)}
          style={styles.map}
        />
        <Button
          title="Înapoi"
          onPress={() => setShowMap(false)}
          buttonStyle={styles.backButton}
        />
      </View>
    );
  }

  return (
    <LocationPermissionHandler>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text h4 style={styles.title}>Exemplu Funcționalități Locație</Text>
          <View style={styles.divider} />

          {/* Status locație */}
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>
              Status: {loading ? 'Se încarcă...' : location ? 'Locație disponibilă' : 'Fără locație'}
            </Text>
            {error && (
              <Text style={styles.errorText}>Eroare: {error.message}</Text>
            )}
          </View>

          {/* Butoane de control */}
          <View style={styles.buttonContainer}>
            <Button
              title="Cere Permisiune"
              onPress={handleRequestPermission}
              disabled={permissionStatus?.granted}
              buttonStyle={[styles.button, styles.primaryButton]}
            />

            <Button
              title="Obține Locația"
              onPress={getCurrentLocation}
              loading={loading}
              disabled={!permissionStatus?.granted}
              buttonStyle={[styles.button, styles.secondaryButton]}
            />

            <Button
              title={isWatching ? 'Oprește Urmărirea' : 'Urmărește Locația'}
              onPress={isWatching ? stopWatching : watchLocation}
              disabled={!permissionStatus?.granted}
              buttonStyle={[styles.button, isWatching ? styles.dangerButton : styles.successButton]}
            />
          </View>

          {/* Butoane pentru exemple */}
          {location && (
            <View style={styles.buttonContainer}>
              <Button
                title="Distanța către București"
                onPress={calculateDistanceToPoint}
                buttonStyle={[styles.button, styles.infoButton]}
              />

              <Button
                title="Formate Coordonate"
                onPress={showCoordinateFormats}
                buttonStyle={[styles.button, styles.infoButton]}
              />

              <Button
                title="Deschide în Maps"
                onPress={openInGoogleMaps}
                buttonStyle={[styles.button, styles.infoButton]}
              />

              <Button
                title="Arată Harta"
                onPress={() => setShowMap(true)}
                buttonStyle={[styles.button, styles.mapButton]}
              />

              <Button
                title={showLocationInfo ? 'Ascunde Info' : 'Arată Info Detaliate'}
                onPress={() => setShowLocationInfo(!showLocationInfo)}
                buttonStyle={[styles.button, styles.infoButton]}
              />
            </View>
          )}
        </View>

        {/* Informații detaliate despre locație */}
        {showLocationInfo && location && (
          <LocationInfo
            location={location}
            onClose={() => setShowLocationInfo(false)}
          />
        )}
      </View>
    </LocationPermissionHandler>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
  },
  card: {
    borderRadius: 12,
    marginBottom: 10,
  },
  title: {
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#E1E1E1',
    marginBottom: 15,
  },
  statusContainer: {
    marginBottom: 20,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 5,
  },
  buttonContainer: {
    gap: 10,
    marginBottom: 10,
  },
  button: {
    borderRadius: 8,
    paddingVertical: 12,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#34C759',
  },
  successButton: {
    backgroundColor: '#30D158',
  },
  dangerButton: {
    backgroundColor: '#FF3B30',
  },
  infoButton: {
    backgroundColor: '#FF9500',
  },
  mapButton: {
    backgroundColor: '#5856D6',
  },
  backButton: {
    backgroundColor: '#666',
    margin: 10,
    borderRadius: 8,
  },
  map: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
});