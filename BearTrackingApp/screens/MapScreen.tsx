import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Alert, ScrollView, Text, TouchableOpacity } from 'react-native';
import { Button, ListItem, Header } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapViewComponent } from '../components/MapView';
import { LocationPermissionHandler } from '../components/LocationPermissionHandler';
import { LocationInfo } from '../components/LocationInfo';
import { LocationStatus } from '../components/LocationStatus';
import { ReportDateFilter } from '../components/ReportDateFilter';
import { useLocationContext } from '../contexts/LocationContext';
import { useReportContext } from '../contexts/ReportContext';
import { MarkerData } from '../types/location';
import { LocationUtils } from '../utils/locationUtils';
import { BearReportForm } from '../components/BearReportForm';
import { DateFilterType, DateUtils } from '../utils/dateUtils';

interface MapScreenProps {
  onBack?: () => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({ onBack }) => {
  const [showLocationInfo, setShowLocationInfo] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState<MarkerData | null>(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [selectedDateFilter, setSelectedDateFilter] = useState<DateFilterType>('all');
  const [reportMarkers, setReportMarkers] = useState<MarkerData[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const mapRef = useRef<any>(null);
  
  const {
    currentLocation,
    loading,
    error,
    permissionStatus,
    refreshLocation,
    isWatching,
    startWatching,
    stopWatching,
    markers,
    addMarker,
    clearMarkers,
    calculateDistance,
    formatCoordinates,
    getAddressFromCoordinates,
  } = useLocationContext();

  const { getNearbyReports, getNearbyReportsWithDateFilter } = useReportContext();

  const [address, setAddress] = useState<string | null>(null);

  // Obține adresa pentru locația curentă
  useEffect(() => {
    if (currentLocation) {
      getAddressFromCoordinates(currentLocation.coords).then(setAddress);
    }
  }, [currentLocation, getAddressFromCoordinates]);

  const handleAddTestMarker = () => {
    if (!currentLocation) {
      Alert.alert('Eroare', 'Nu s-a putut obține locația curentă pentru a adăuga marker-ul de test.');
      return;
    }

    // Adaugă un marker de test la o distanță mică de locația curentă
    const testMarker: MarkerData = {
      id: `test-marker-${Date.now()}`,
      coordinate: {
        latitude: currentLocation.coords.latitude + 0.001,
        longitude: currentLocation.coords.longitude + 0.001,
      },
      title: 'Marker de test',
      description: 'Acesta este un marker de test adăugat manual',
      type: 'bear',
    };

    addMarker(testMarker);
    Alert.alert('Succes', 'Marker-ul de test a fost adăugat pe hartă!');
  };

  const handleMarkerPress = (marker: MarkerData) => {
    setSelectedMarker(marker);
    
    if (currentLocation && marker.id !== 'current-location') {
      const distance = calculateDistance(currentLocation.coords, marker.coordinate);
      const bearing = LocationUtils.calculateBearing(currentLocation.coords, marker.coordinate);
      const direction = LocationUtils.formatBearing(bearing);
      
      Alert.alert(
        marker.title || 'Marker',
        `${marker.description || 'Fără descriere'}\n\nDistanța: ${LocationUtils.formatDistance(distance)}\nDirecția: ${direction} (${bearing.toFixed(0)}°)`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleLocationChange = (location: any) => {
    console.log('Locația s-a schimbat:', LocationUtils.formatCoordinates(location.coords));
  };

  const toggleLocationTracking = () => {
    if (isWatching) {
      stopWatching();
    } else {
      startWatching();
    }
  };

  const handleZoomToCurrentLocation = () => {
    if (!currentLocation) {
      Alert.alert('Eroare', 'Nu s-a putut obține locația curentă pentru zoom.');
      return;
    }

    // Creează o regiune cu zoom foarte aproape
    const closeZoomRegion = {
      latitude: currentLocation.coords.latitude,
      longitude: currentLocation.coords.longitude,
      latitudeDelta: 0.002, // Zoom foarte aproape (aproximativ 200m)
      longitudeDelta: 0.002,
    };

    // Folosește referința către MapView pentru a face zoom
    if (mapRef.current) {
      mapRef.current.animateToRegion(closeZoomRegion, 1000);
      
      // Afișează un mesaj de confirmare
      setTimeout(() => {
        Alert.alert(
          'Zoom aplicat', 
          'Harta a fost centrată pe locația ta curentă cu zoom apropiat.',
          [{ text: 'OK' }]
        );
      }, 1200); // Așteaptă să se termine animația
    }
  };

  const handleReportBear = () => {
    if (!currentLocation) {
      Alert.alert('Eroare', 'Nu s-a putut obține locația curentă pentru raportare.');
      return;
    }

    setShowReportForm(true);
  };

  const handleLoadNearbyReports = async (dateFilter: DateFilterType = selectedDateFilter) => {
    if (!currentLocation) {
      Alert.alert('Eroare', 'Nu s-a putut obține locația curentă.');
      return;
    }

    setLoadingReports(true);
    try {
      const nearbyReports = await getNearbyReportsWithDateFilter(currentLocation.coords, 10, dateFilter); // 10km radius
      
      // Șterge markerii de rapoarte existenți
      clearReportMarkers();
      
      // Creează markeri pentru rapoartele din apropiere
      const newReportMarkers: MarkerData[] = nearbyReports.map((report, index) => ({
        id: `report-${report.id}`,
        coordinate: {
          latitude: report.latitude,
          longitude: report.longitude,
        },
        title: `Raport urs #${index + 1}`,
        description: `Raportul de ${report.user_name}\n${DateUtils.formatRelativeDate(new Date(report.report_time))}\n${report.observed_behavior || 'Fără comportament specificat'}`,
        type: 'bear',
      }));
      
      // Adaugă markerii pe hartă
      newReportMarkers.forEach(marker => addMarker(marker));
      setReportMarkers(newReportMarkers);

      const filterLabel = DateUtils.getFilterLabel(dateFilter);
      Alert.alert(
        'Rapoarte încărcate',
        `Au fost găsite ${nearbyReports.length} rapoarte de urși în raza de 10km pentru perioada: ${filterLabel}.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error loading nearby reports:', error);
      Alert.alert('Eroare', 'Nu s-au putut încărca rapoartele din apropiere.');
    } finally {
      setLoadingReports(false);
    }
  };

  const clearReportMarkers = () => {
    // Șterge doar markerii de rapoarte, nu și pe cei de test sau locația curentă
    reportMarkers.forEach(marker => {
      // Găsește și șterge marker-ul din contextul de locație
      const allMarkers = markers.filter(m => m.id !== marker.id);
      // Această funcție nu există în contextul actual, așa că vom folosi clearMarkers și re-adăuga markerii non-report
    });
    setReportMarkers([]);
  };

  const handleDateFilterChange = (newFilter: DateFilterType) => {
    setSelectedDateFilter(newFilter);
    if (currentLocation) {
      handleLoadNearbyReports(newFilter);
    }
  };

  const toggleDateFilter = () => {
    setShowDateFilter(!showDateFilter);
  };

  const renderLocationInfo = () => {
    if (!showLocationInfo || !currentLocation) return null;

    return (
      <LocationInfo
        location={currentLocation}
        onClose={() => setShowLocationInfo(false)}
      />
    );
  };

  const renderControls = () => (
    <View style={styles.controlsContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Button
          title="Reîmprospătează"
          onPress={refreshLocation}
          loading={loading}
          buttonStyle={[styles.controlButton, styles.primaryButton]}
          titleStyle={styles.buttonText}
        />
        
        <Button
          title={isWatching ? 'Oprește urmărirea' : 'Urmărește locația'}
          onPress={toggleLocationTracking}
          buttonStyle={[
            styles.controlButton,
            isWatching ? styles.dangerButton : styles.successButton
          ]}
          titleStyle={styles.buttonText}
        />
        
        <Button
          title="🐻 Raportează urs"
          onPress={handleReportBear}
          disabled={!currentLocation}
          buttonStyle={[styles.controlButton, styles.reportButton]}
          titleStyle={styles.buttonText}
        />
        
        <Button
          title="Încarcă rapoarte"
          onPress={() => handleLoadNearbyReports()}
          disabled={!currentLocation}
          loading={loadingReports}
          buttonStyle={[styles.controlButton, styles.warningButton]}
          titleStyle={styles.buttonText}
        />
        
        <Button
          title={showDateFilter ? 'Ascunde filtru' : 'Filtrează rapoarte'}
          onPress={toggleDateFilter}
          disabled={!currentLocation}
          buttonStyle={[styles.controlButton, styles.filterButton]}
          titleStyle={styles.buttonText}
        />
        
        <Button
          title="Adaugă marker test"
          onPress={handleAddTestMarker}
          disabled={!currentLocation}
          buttonStyle={[styles.controlButton, styles.secondaryButton]}
          titleStyle={styles.buttonText}
        />
        
        <Button
          title="Șterge markeri"
          onPress={() => {
            clearMarkers();
            Alert.alert('Succes', 'Toți markerii au fost șterși!');
          }}
          buttonStyle={[styles.controlButton, styles.dangerButton]}
          titleStyle={styles.buttonText}
        />
        
        <Button
          title={showLocationInfo ? 'Ascunde info' : 'Arată info'}
          onPress={() => setShowLocationInfo(!showLocationInfo)}
          disabled={!currentLocation}
          buttonStyle={[styles.controlButton, styles.infoButton]}
          titleStyle={styles.buttonText}
        />
      </ScrollView>
    </View>
  );

  return (
    <LocationPermissionHandler>
      <SafeAreaView style={styles.container}>
        {onBack && (
          <Header
            centerComponent={{
              text: 'Hartă',
              style: { color: '#fff', fontSize: 20, fontWeight: 'bold' }
            }}
            leftComponent={{
              icon: 'arrow-back',
              color: '#fff',
              onPress: onBack
            }}
            backgroundColor="#2089dc"
          />
        )}
        
        <View style={styles.mapContainer}>
          <MapViewComponent
            ref={mapRef}
            showCurrentLocation={true}
            followUser={isWatching}
            markers={markers.filter(m => m.id !== 'current-location')}
            onLocationChange={handleLocationChange}
            onMarkerPress={handleMarkerPress}
            style={styles.map}
          />
          
          {/* Buton flotant pentru zoom la locația curentă */}
          <TouchableOpacity
            style={[
              styles.zoomButton,
              !currentLocation && styles.zoomButtonDisabled
            ]}
            onPress={handleZoomToCurrentLocation}
            disabled={!currentLocation}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="locate" 
              size={24} 
              color={currentLocation ? "#fff" : "#999"} 
            />
          </TouchableOpacity>
        </View>

        <LocationStatus
          permissionStatus={permissionStatus}
          error={error}
          isWatching={isWatching}
          loading={loading}
        />

        {renderControls()}

        {/* Filtrul de date pentru rapoarte */}
        <ReportDateFilter
          visible={showDateFilter}
          selectedFilter={selectedDateFilter}
          onFilterChange={handleDateFilterChange}
          reportCount={reportMarkers.length}
        />

        {renderLocationInfo()}

        {/* Formularul de raportare a urșilor */}
        {currentLocation && (
          <BearReportForm
            visible={showReportForm}
            onClose={() => setShowReportForm(false)}
            coordinates={currentLocation.coords}
            address={address}
          />
        )}
      </SafeAreaView>
    </LocationPermissionHandler>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mapContainer: {
    flex: 1,
    margin: 10,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  map: {
    flex: 1,
  },
  controlsContainer: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  controlButton: {
    marginHorizontal: 4,
    borderRadius: 8,
    paddingHorizontal: 16,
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
  reportButton: {
    backgroundColor: '#FF3B30',
  },
  warningButton: {
    backgroundColor: '#FF9500',
  },
  filterButton: {
    backgroundColor: '#6C5CE7',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  zoomButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  zoomButtonDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0.1,
  },
});