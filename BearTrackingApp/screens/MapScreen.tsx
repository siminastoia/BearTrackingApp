import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  Alert, 
  RefreshControl, 
  ScrollView, 
  Text, 
  TouchableOpacity,
  AppState,
  AppStateStatus
} from 'react-native';
import { Button, Header } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { LocationPermissionHandler } from '../components/LocationPermissionHandler';
import { LocationStatus } from '../components/LocationStatus';
import { BearReportForm } from '../components/BearReportForm';
import { useLocationContext } from '../contexts/LocationContext';
import { supabase } from '../lib/supabase';
import { DateUtils } from '../utils/dateUtils';

// Tipuri pentru rapoartele publice (fără PII)
export interface BearReportPublic {
  id: string;
  latitude: number;
  longitude: number;
  observed_behavior: string;
  report_time: string;
}

interface MapScreenProps {
  onBack?: () => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({ onBack }) => {
  // State pentru rapoartele publice
  const [publicReports, setPublicReports] = useState<BearReportPublic[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // State pentru formularul de raportare
  const [showReportForm, setShowReportForm] = useState(false);
  
  // Referințe pentru cleanup
  const mapRef = useRef<MapView>(null);
  const realtimeChannelRef = useRef<any>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  
  // Context pentru locația curentă
  const {
    currentLocation,
    loading: locationLoading,
    error: locationError,
    permissionStatus,
    refreshLocation,
    isWatching,
    startWatching,
    stopWatching,
  } = useLocationContext();

  // Debounced state update pentru performanță
  const debouncedSetReports = useCallback((reports: BearReportPublic[]) => {
    const timeoutId = setTimeout(() => {
      setPublicReports(reports);
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, []);

  // Funcție pentru obținerea rapoartelor publice
  const fetchPublicReports = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setError(null);

    try {
      console.log('Fetching public bear reports...');
      
      const { data, error: rpcError } = await supabase.rpc('get_bear_reports_public', { 
        since: null 
      });

      if (rpcError) {
        console.error('Error fetching public reports:', rpcError);
        console.error('RPC Error details:', {
          message: rpcError.message,
          details: rpcError.details,
          hint: rpcError.hint,
          code: rpcError.code
        });
        setError('Nu s-au putut încărca rapoartele publice');
        return;
      }

      if (data && Array.isArray(data)) {
        console.log(`Loaded ${data.length} public bear reports`);
        console.log('Sample report data:', data.length > 0 ? data[0] : 'No reports');
        
        // Validează datele înainte de a le seta
        const validReports = data.filter(report => 
          report && 
          typeof report.latitude === 'number' && 
          typeof report.longitude === 'number' &&
          !isNaN(report.latitude) && 
          !isNaN(report.longitude) &&
          report.latitude >= -90 && report.latitude <= 90 &&
          report.longitude >= -180 && report.longitude <= 180
        );
        
        console.log(`${validReports.length} valid reports after filtering`);
        debouncedSetReports(validReports);
      } else {
        console.log('No data received or data is not an array:', data);
        debouncedSetReports([]);
      }
    } catch (err) {
      console.error('Unexpected error fetching public reports:', err);
      setError('Eroare neașteptată la încărcarea rapoartelor');
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, [debouncedSetReports]);

  // Funcție pentru configurarea Realtime (cu fallback la polling)
  const setupRealtimeOrPolling = useCallback(() => {
    // Cleanup existing subscriptions
    if (realtimeChannelRef.current) {
      realtimeChannelRef.current.unsubscribe();
      realtimeChannelRef.current = null;
    }
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }

    // Încearcă să configureze Realtime pentru view-ul public
    try {
      console.log('Setting up Realtime subscription for public bear reports...');
      
      const channel = supabase
        .channel('realtime:public:bear_reports_public')
        .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'bear_reports_public' 
          }, 
          (payload) => {
            console.log('Realtime event received:', payload.eventType);
            // Reîncarcă datele la orice schimbare
            fetchPublicReports(false);
          }
        )
        .subscribe((status) => {
          console.log('Realtime subscription status:', status);
          
          if (status === 'SUBSCRIBED') {
            console.log('Successfully subscribed to Realtime updates');
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            console.log('Realtime failed, falling back to polling...');
            setupPolling();
          }
        });

      realtimeChannelRef.current = channel;
      
      // Fallback la polling după 5 secunde dacă Realtime nu funcționează
      setTimeout(() => {
        if (realtimeChannelRef.current && 
            realtimeChannelRef.current.state !== 'joined') {
          console.log('Realtime timeout, falling back to polling...');
          setupPolling();
        }
      }, 5000);
      
    } catch (err) {
      console.log('Realtime setup failed, using polling:', err);
      setupPolling();
    }
  }, [fetchPublicReports]);

  // Funcție pentru configurarea polling-ului
  const setupPolling = useCallback(() => {
    if (realtimeChannelRef.current) {
      realtimeChannelRef.current.unsubscribe();
      realtimeChannelRef.current = null;
    }
    
    console.log('Setting up polling for public bear reports (30s interval)...');
    pollIntervalRef.current = setInterval(() => {
      fetchPublicReports(false);
    }, 30000); // 30 secunde
  }, [fetchPublicReports]);

  // Handler pentru schimbarea stării aplicației
  const handleAppStateChange = useCallback((nextAppState: AppStateStatus) => {
    if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
      console.log('App became active, refreshing public reports...');
      fetchPublicReports(false);
    }
    appStateRef.current = nextAppState;
  }, [fetchPublicReports]);

  // Pull-to-refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPublicReports(false);
    setRefreshing(false);
  }, [fetchPublicReports]);

  // Helper pentru culoarea pin-ului bazată pe status (pentru viitor)
  const statusToPinColor = useCallback((status: 'new' | 'in_progress' | 'resolved') => {
    switch (status) {
      case 'new':
        return '#FF3B30'; // Roșu pentru nou
      case 'in_progress':
        return '#FF9500'; // Portocaliu pentru în progres
      case 'resolved':
        return '#34C759'; // Verde pentru rezolvat
      default:
        return '#FF3B30'; // Default roșu
    }
  }, []);

  // Formatează data pentru afișare locală
  const formatLocalDateTime = useCallback((dateString: string) => {
    try {
      const date = new Date(dateString);
      return DateUtils.formatRelativeDate(date);
    } catch (err) {
      return 'Dată invalidă';
    }
  }, []);

  // Effect pentru inițializarea componentei
  useEffect(() => {
    console.log('MapScreen mounted, initializing...');
    
    // Încarcă datele inițiale
    fetchPublicReports();
    
    // Configurează Realtime sau polling
    setupRealtimeOrPolling();
    
    // Configurează listener pentru starea aplicației
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    // Cleanup la unmount
    return () => {
      console.log('MapScreen unmounting, cleaning up...');
      
      if (realtimeChannelRef.current) {
        realtimeChannelRef.current.unsubscribe();
      }
      
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      
      subscription?.remove();
    };
  }, [fetchPublicReports, setupRealtimeOrPolling, handleAppStateChange]);

  // Handler pentru apăsarea pe marker
  const handleMarkerPress = useCallback((report: BearReportPublic) => {
    const formattedTime = formatLocalDateTime(report.report_time);
    
    Alert.alert(
      'Raport urs',
      `Comportament: ${report.observed_behavior || 'Nespecificat'}\n\nData: ${formattedTime}`,
      [{ text: 'OK' }]
    );
  }, [formatLocalDateTime]);

  // Handler pentru zoom la locația curentă
  const handleZoomToCurrentLocation = useCallback(() => {
    if (!currentLocation || !mapRef.current) {
      Alert.alert('Eroare', 'Nu s-a putut obține locația curentă pentru zoom.');
      return;
    }

    const region = {
      latitude: currentLocation.coords.latitude,
      longitude: currentLocation.coords.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };

    mapRef.current.animateToRegion(region, 1000);
  }, [currentLocation]);

  // Handler pentru zoom la toate rapoartele
  const handleFitToReports = useCallback(() => {
    if (!mapRef.current || publicReports.length === 0) {
      Alert.alert('Info', 'Nu există rapoarte pentru a ajusta zoom-ul.');
      return;
    }

    if (publicReports.length === 1) {
      // Dacă există doar un raport, centrează pe el
      const report = publicReports[0];
      const region = {
        latitude: Number(report.latitude),
        longitude: Number(report.longitude),
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      mapRef.current.animateToRegion(region, 1000);
      return;
    }

    // Calculează bounding box pentru toate rapoartele
    const coordinates = publicReports.map(report => ({
      latitude: Number(report.latitude),
      longitude: Number(report.longitude),
    }));

    mapRef.current.fitToCoordinates(coordinates, {
      edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
      animated: true,
    });
  }, [publicReports]);

  // Toggle pentru urmărirea locației
  const toggleLocationTracking = useCallback(() => {
    if (isWatching) {
      stopWatching();
    } else {
      startWatching();
    }
  }, [isWatching, startWatching, stopWatching]);

  // Handler pentru deschiderea formularului de raportare
  const handleReportBear = useCallback(() => {
    if (!currentLocation) {
      Alert.alert(
        'Locația necesară',
        'Pentru a raporta un urs, este necesară locația ta curentă. Te rugăm să activezi GPS-ul și să permiți accesul la locație.',
        [{ text: 'OK' }]
      );
      return;
    }
    setShowReportForm(true);
  }, [currentLocation]);

  // Handler pentru închiderea formularului de raportare
  const handleCloseReportForm = useCallback(() => {
    setShowReportForm(false);
    // Reîncarcă rapoartele după ce se închide formularul pentru a vedea noul raport
    fetchPublicReports(false);
  }, [fetchPublicReports]);

  // Renderează controalele
  const renderControls = () => (
    <View style={styles.controlsContainer}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#007AFF"
          />
        }
      >
        <Button
          title="Reîmprospătează"
          onPress={refreshLocation}
          loading={locationLoading}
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
          title="Reîncarcă rapoarte"
          onPress={() => fetchPublicReports()}
          loading={loading}
          buttonStyle={[styles.controlButton, styles.warningButton]}
          titleStyle={styles.buttonText}
        />
        
        <Button
          title="Vezi toate"
          onPress={handleFitToReports}
          disabled={publicReports.length === 0}
          buttonStyle={[
            styles.controlButton, 
            styles.infoButton,
            publicReports.length === 0 && styles.disabledButton
          ]}
          titleStyle={styles.buttonText}
          icon={
            <Ionicons 
              name="expand" 
              size={16} 
              color="#fff" 
              style={{ marginRight: 5 }} 
            />
          }
        />
        
        <Button
          title="Raportează urs"
          onPress={handleReportBear}
          buttonStyle={[styles.controlButton, styles.reportButton]}
          titleStyle={styles.buttonText}
          icon={
            <Ionicons 
              name="warning" 
              size={16} 
              color="#fff" 
              style={{ marginRight: 5 }} 
            />
          }
        />
      </ScrollView>
    </View>
  );

  // Renderează starea de încărcare
  if (loading && publicReports.length === 0) {
    return (
      <LocationPermissionHandler>
        <SafeAreaView style={styles.container}>
          {onBack && (
            <Header
              centerComponent={{
                text: 'Hartă rapoarte publice',
                style: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
              }}
              leftComponent={{
                icon: 'arrow-back',
                color: '#fff',
                onPress: onBack
              }}
              backgroundColor="#2089dc"
            />
          )}
          
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Se încarcă rapoartele publice...</Text>
          </View>
        </SafeAreaView>
      </LocationPermissionHandler>
    );
  }

  return (
    <LocationPermissionHandler>
      <SafeAreaView style={styles.container}>
        {onBack && (
          <Header
            centerComponent={{
              text: 'Hartă rapoarte publice',
              style: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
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
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: currentLocation?.coords.latitude || 45.9432,
              longitude: currentLocation?.coords.longitude || 24.9668,
              latitudeDelta: 0.1,
              longitudeDelta: 0.1,
            }}
            showsUserLocation={true}
            showsMyLocationButton={false}
            followsUserLocation={isWatching}
          >
            {/* Markere pentru rapoartele publice */}
            {publicReports.map((report) => {
              // Debug logging pentru fiecare marker
              console.log(`Rendering marker for report ${report.id}:`, {
                latitude: report.latitude,
                longitude: report.longitude,
                behavior: report.observed_behavior
              });
              
              return (
                <Marker
                  key={report.id}
                  coordinate={{
                    latitude: Number(report.latitude),
                    longitude: Number(report.longitude),
                  }}
                  title={report.observed_behavior || 'Raport urs'}
                  description={formatLocalDateTime(report.report_time)}
                  pinColor={statusToPinColor('new')} // Toate rapoartele sunt considerate 'new' pentru moment
                  onPress={() => handleMarkerPress(report)}
                />
              );
            })}
          </MapView>
          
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

          {/* Buton flotant pentru raportarea ursilor */}
          <TouchableOpacity
            style={[
              styles.reportFloatingButton,
              !currentLocation && styles.reportFloatingButtonDisabled
            ]}
            onPress={handleReportBear}
            disabled={!currentLocation}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="warning" 
              size={28} 
              color={currentLocation ? "#fff" : "#999"} 
            />
          </TouchableOpacity>
          
          {/* Indicator pentru numărul de rapoarte */}
          <View style={styles.reportsCounter}>
            <Text style={styles.reportsCounterText}>
              {publicReports.length} rapoarte
            </Text>
          </View>
        </View>

        <LocationStatus
          permissionStatus={permissionStatus}
          error={locationError}
          isWatching={isWatching}
          loading={locationLoading}
        />

        {/* Afișează eroarea dacă există */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={() => fetchPublicReports()}
            >
              <Text style={styles.retryButtonText}>Reîncearcă</Text>
            </TouchableOpacity>
          </View>
        )}



        {renderControls()}

        {/* Formular pentru raportarea ursilor */}
        {currentLocation && (
          <BearReportForm
            visible={showReportForm}
            onClose={handleCloseReportForm}
            coordinates={{
              latitude: currentLocation.coords.latitude,
              longitude: currentLocation.coords.longitude,
            }}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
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
  successButton: {
    backgroundColor: '#30D158',
  },
  dangerButton: {
    backgroundColor: '#FF3B30',
  },
  warningButton: {
    backgroundColor: '#FF9500',
  },
  reportButton: {
    backgroundColor: '#FF3B30',
  },
  infoButton: {
    backgroundColor: '#5856D6',
  },
  disabledButton: {
    backgroundColor: '#ccc',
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
  reportFloatingButton: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  reportFloatingButtonDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0.1,
  },
  reportsCounter: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  reportsCounterText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#FFE6E6',
    padding: 12,
    margin: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    flex: 1,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
});