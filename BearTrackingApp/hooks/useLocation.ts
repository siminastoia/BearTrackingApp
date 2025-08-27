import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import { LocationData, LocationPermissionStatus, LocationError, LocationCoordinates } from '../types/location';

interface UseLocationReturn {
  location: LocationData | null;
  loading: boolean;
  error: LocationError | null;
  permissionStatus: LocationPermissionStatus | null;
  requestPermission: () => Promise<boolean>;
  getCurrentLocation: () => Promise<LocationData | null>;
  watchLocation: () => void;
  stopWatching: () => void;
  isWatching: boolean;
}

export const useLocation = (): UseLocationReturn => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<LocationError | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<LocationPermissionStatus | null>(null);
  const [watchSubscription, setWatchSubscription] = useState<Location.LocationSubscription | null>(null);
  const [isWatching, setIsWatching] = useState<boolean>(false);

  // Verifică statusul permisiunii la încărcarea hook-ului
  useEffect(() => {
    checkPermissionStatus();
  }, []);

  const checkPermissionStatus = async () => {
    try {
      const { status, canAskAgain } = await Location.getForegroundPermissionsAsync();
      setPermissionStatus({
        granted: status === 'granted',
        canAskAgain,
        status: status as 'granted' | 'denied' | 'undetermined'
      });
    } catch (err) {
      console.error('Error checking permission status:', err);
      setError({
        code: 'PERMISSION_CHECK_ERROR',
        message: 'Nu s-a putut verifica statusul permisiunii pentru locație'
      });
    }
  };

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      setError(null);
      
      // Verifică mai întâi dacă permisiunea este deja acordată
      const { status: currentStatus } = await Location.getForegroundPermissionsAsync();
      
      if (currentStatus === 'granted') {
        setPermissionStatus({
          granted: true,
          canAskAgain: true,
          status: 'granted'
        });
        return true;
      }

      // Cere permisiunea
      const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
      
      const newPermissionStatus: LocationPermissionStatus = {
        granted: status === 'granted',
        canAskAgain,
        status: status as 'granted' | 'denied' | 'undetermined'
      };
      
      setPermissionStatus(newPermissionStatus);

      if (status !== 'granted') {
        setError({
          code: 'PERMISSION_DENIED',
          message: canAskAgain 
            ? 'Permisiunea pentru locație a fost refuzată. Te rugăm să o acorzi pentru a putea folosi această funcționalitate.'
            : 'Permisiunea pentru locație a fost refuzată permanent. Te rugăm să o activezi din setările aplicației.'
        });
        return false;
      }

      return true;
    } catch (err) {
      console.error('Error requesting permission:', err);
      setError({
        code: 'PERMISSION_REQUEST_ERROR',
        message: 'Eroare la cererea permisiunii pentru locație'
      });
      return false;
    }
  }, []);

  const getCurrentLocation = useCallback(async (): Promise<LocationData | null> => {
    try {
      setLoading(true);
      setError(null);

      // Verifică permisiunea
      if (!permissionStatus?.granted) {
        const hasPermission = await requestPermission();
        if (!hasPermission) {
          return null;
        }
      }

      // Verifică dacă serviciile de locație sunt activate
      const isLocationEnabled = await Location.hasServicesEnabledAsync();
      if (!isLocationEnabled) {
        setError({
          code: 'LOCATION_SERVICES_DISABLED',
          message: 'Serviciile de locație sunt dezactivate. Te rugăm să le activezi din setările dispozitivului.'
        });
        return null;
      }

      // Obține locația curentă
      const locationResult = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const locationData: LocationData = {
        coords: {
          latitude: locationResult.coords.latitude,
          longitude: locationResult.coords.longitude,
          altitude: locationResult.coords.altitude || undefined,
          accuracy: locationResult.coords.accuracy || undefined,
          altitudeAccuracy: locationResult.coords.altitudeAccuracy || undefined,
          heading: locationResult.coords.heading || undefined,
          speed: locationResult.coords.speed || undefined,
        },
        timestamp: locationResult.timestamp,
      };

      setLocation(locationData);
      return locationData;

    } catch (err: any) {
      console.error('Error getting current location:', err);
      
      let errorMessage = 'Nu s-a putut obține locația curentă';
      let errorCode = 'LOCATION_ERROR';

      if (err.code === 'E_LOCATION_TIMEOUT') {
        errorMessage = 'Timeout la obținerea locației. Te rugăm să încerci din nou.';
        errorCode = 'LOCATION_TIMEOUT';
      } else if (err.code === 'E_LOCATION_UNAVAILABLE') {
        errorMessage = 'Locația nu este disponibilă în acest moment.';
        errorCode = 'LOCATION_UNAVAILABLE';
      }

      setError({
        code: errorCode,
        message: errorMessage
      });
      
      return null;
    } finally {
      setLoading(false);
    }
  }, [permissionStatus, requestPermission]);

  const watchLocation = useCallback(async () => {
    try {
      setError(null);

      // Verifică permisiunea
      if (!permissionStatus?.granted) {
        const hasPermission = await requestPermission();
        if (!hasPermission) {
          return;
        }
      }

      // Verifică dacă serviciile de locație sunt activate
      const isLocationEnabled = await Location.hasServicesEnabledAsync();
      if (!isLocationEnabled) {
        setError({
          code: 'LOCATION_SERVICES_DISABLED',
          message: 'Serviciile de locație sunt dezactivate. Te rugăm să le activezi din setările dispozitivului.'
        });
        return;
      }

      // Oprește urmărirea anterioară dacă există
      if (watchSubscription) {
        watchSubscription.remove();
      }

      // Începe urmărirea locației
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Actualizează la fiecare 5 secunde
          distanceInterval: 10, // Actualizează dacă s-a mișcat cu cel puțin 10 metri
        },
        (locationResult) => {
          const locationData: LocationData = {
            coords: {
              latitude: locationResult.coords.latitude,
              longitude: locationResult.coords.longitude,
              altitude: locationResult.coords.altitude || undefined,
              accuracy: locationResult.coords.accuracy || undefined,
              altitudeAccuracy: locationResult.coords.altitudeAccuracy || undefined,
              heading: locationResult.coords.heading || undefined,
              speed: locationResult.coords.speed || undefined,
            },
            timestamp: locationResult.timestamp,
          };
          
          setLocation(locationData);
        }
      );

      setWatchSubscription(subscription);
      setIsWatching(true);

    } catch (err: any) {
      console.error('Error watching location:', err);
      setError({
        code: 'LOCATION_WATCH_ERROR',
        message: 'Nu s-a putut începe urmărirea locației'
      });
    }
  }, [permissionStatus, requestPermission, watchSubscription]);

  const stopWatching = useCallback(() => {
    if (watchSubscription) {
      watchSubscription.remove();
      setWatchSubscription(null);
      setIsWatching(false);
    }
  }, [watchSubscription]);

  // Cleanup la unmount
  useEffect(() => {
    return () => {
      if (watchSubscription) {
        watchSubscription.remove();
      }
    };
  }, [watchSubscription]);

  return {
    location,
    loading,
    error,
    permissionStatus,
    requestPermission,
    getCurrentLocation,
    watchLocation,
    stopWatching,
    isWatching,
  };
};