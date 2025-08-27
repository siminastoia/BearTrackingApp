import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator, Text } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { LocationData, MarkerData, MapRegion } from '../types/location';
import { useLocation } from '../hooks/useLocation';
import { LocationService } from '../services/locationService';

interface MapViewComponentProps {
  initialRegion?: MapRegion;
  markers?: MarkerData[];
  showCurrentLocation?: boolean;
  onLocationChange?: (location: LocationData) => void;
  onMarkerPress?: (marker: MarkerData) => void;
  style?: any;
  followUser?: boolean;
  zoomLevel?: number;
}

export const MapViewComponent = React.forwardRef<MapView, MapViewComponentProps>(({
  initialRegion,
  markers = [],
  showCurrentLocation = true,
  onLocationChange,
  onMarkerPress,
  style,
  followUser = false,
  zoomLevel = 0.01,
}, ref) => {
  const mapRef = useRef<MapView>(null);
  
  // Combină ref-ul intern cu cel extern
  React.useImperativeHandle(ref, () => mapRef.current!);
  const [region, setRegion] = useState<Region | undefined>(initialRegion);
  const [isMapReady, setIsMapReady] = useState(false);
  

  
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

  // Inițializează locația la mount
  useEffect(() => {
    if (showCurrentLocation && !location) {
      handleLocationRequest();
    }
  }, [showCurrentLocation]);

  // Urmărește locația dacă followUser este true
  useEffect(() => {
    if (followUser && showCurrentLocation && permissionStatus?.granted) {
      if (!isWatching) {
        watchLocation();
      }
    } else if (isWatching) {
      stopWatching();
    }

    return () => {
      if (isWatching) {
        stopWatching();
      }
    };
  }, [followUser, showCurrentLocation, permissionStatus?.granted]);

  // Actualizează regiunea când se schimbă locația
  useEffect(() => {
    if (location && followUser && isMapReady) {
      const newRegion = LocationService.createMapRegion(
        location.coords,
        zoomLevel,
        zoomLevel
      );
      
      mapRef.current?.animateToRegion(newRegion, 1000);
      setRegion(newRegion);
      
      if (onLocationChange) {
        onLocationChange(location);
      }
    }
  }, [location, followUser, isMapReady, zoomLevel, onLocationChange]);

  const handleLocationRequest = async () => {
    try {
      if (!permissionStatus?.granted) {
        const hasPermission = await requestPermission();
        if (!hasPermission) {
          showPermissionAlert();
          return;
        }
      }

      const currentLocation = await getCurrentLocation();
      if (currentLocation && isMapReady) {
        const newRegion = LocationService.createMapRegion(
          currentLocation.coords,
          zoomLevel,
          zoomLevel
        );
        
        mapRef.current?.animateToRegion(newRegion, 1000);
        setRegion(newRegion);
      }
    } catch (err) {
      console.error('Error handling location request:', err);
    }
  };

  const showPermissionAlert = () => {
    const message = permissionStatus?.canAskAgain
      ? 'Pentru a afișa locația ta pe hartă, aplicația are nevoie de permisiunea pentru locație. Te rugăm să o acorzi.'
      : 'Permisiunea pentru locație a fost refuzată permanent. Te rugăm să o activezi din setările aplicației pentru a putea folosi această funcționalitate.';

    Alert.alert(
      'Permisiune necesară',
      message,
      [
        {
          text: 'Anulează',
          style: 'cancel',
        },
        {
          text: permissionStatus?.canAskAgain ? 'Acordă permisiunea' : 'Deschide setările',
          onPress: permissionStatus?.canAskAgain ? requestPermission : undefined,
        },
      ]
    );
  };

  const handleMarkerPress = (marker: MarkerData) => {
    if (onMarkerPress) {
      onMarkerPress(marker);
    }
  };







  const handleMapReady = () => {
    setIsMapReady(true);
    
    // Dacă avem o regiune inițială, o setăm
    if (initialRegion) {
      setRegion(initialRegion);
    }
    // Altfel, dacă trebuie să afișăm locația curentă, o cerem
    else if (showCurrentLocation && !location) {
      handleLocationRequest();
    }
  };

  const renderCurrentLocationMarker = () => {
    if (!showCurrentLocation || !location) return null;

    const currentLocationMarker: MarkerData = {
      id: 'current-location',
      coordinate: location.coords,
      title: 'Locația ta',
      description: 'Poziția curentă',
      type: 'current',
    };

    return (
      <Marker
        key={currentLocationMarker.id}
        coordinate={currentLocationMarker.coordinate}
        title={currentLocationMarker.title}
        description={currentLocationMarker.description}
        pinColor="blue"
        onPress={() => handleMarkerPress(currentLocationMarker)}
      />
    );
  };

  const renderMarkers = () => {
    return markers.map((marker) => (
      <Marker
        key={marker.id}
        coordinate={marker.coordinate}
        title={marker.title}
        description={marker.description}
        pinColor={marker.type === 'bear' ? 'red' : 'green'}
        onPress={() => handleMarkerPress(marker)}
      />
    ));
  };

  if (error && error.code === 'PERMISSION_DENIED') {
    return (
      <View style={[styles.container, styles.centerContent, style]}>
        <Text style={styles.errorText}>
          {error.message}
        </Text>
        <Text style={styles.helpText}>
          Te rugăm să acorzi permisiunea pentru locație din setările aplicației.
        </Text>
      </View>
    );
  }

  if (error && error.code === 'LOCATION_SERVICES_DISABLED') {
    return (
      <View style={[styles.container, styles.centerContent, style]}>
        <Text style={styles.errorText}>
          Serviciile de locație sunt dezactivate
        </Text>
        <Text style={styles.helpText}>
          Te rugăm să activezi serviciile de locație din setările dispozitivului.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        onMapReady={handleMapReady}
        showsUserLocation={false} // Folosim marker-ul nostru personalizat
        showsMyLocationButton={false}
        showsCompass={true}
        showsScale={true}
        onRegionChangeComplete={setRegion}
      >
        {renderCurrentLocationMarker()}
        {renderMarkers()}
      </MapView>
      
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Se obține locația...</Text>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 10,
  },
  helpText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#007AFF',
  },
});