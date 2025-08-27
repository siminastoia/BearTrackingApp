import * as Location from 'expo-location';
import { LocationData, LocationCoordinates, LocationPermissionStatus, MapRegion } from '../types/location';

export class LocationService {
  /**
   * Verifică dacă permisiunea pentru locație este acordată
   */
  static async checkPermission(): Promise<LocationPermissionStatus> {
    try {
      const { status, canAskAgain } = await Location.getForegroundPermissionsAsync();
      
      return {
        granted: status === 'granted',
        canAskAgain,
        status: status as 'granted' | 'denied' | 'undetermined'
      };
    } catch (error) {
      console.error('Error checking location permission:', error);
      return {
        granted: false,
        canAskAgain: false,
        status: 'denied'
      };
    }
  }

  /**
   * Cere permisiunea pentru locație
   */
  static async requestPermission(): Promise<LocationPermissionStatus> {
    try {
      const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
      
      return {
        granted: status === 'granted',
        canAskAgain,
        status: status as 'granted' | 'denied' | 'undetermined'
      };
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return {
        granted: false,
        canAskAgain: false,
        status: 'denied'
      };
    }
  }

  /**
   * Verifică dacă serviciile de locație sunt activate
   */
  static async isLocationEnabled(): Promise<boolean> {
    try {
      return await Location.hasServicesEnabledAsync();
    } catch (error) {
      console.error('Error checking if location services are enabled:', error);
      return false;
    }
  }

  /**
   * Obține locația curentă
   */
  static async getCurrentLocation(): Promise<{ data: LocationData | null; error?: string }> {
    try {
      // Verifică permisiunea
      const permission = await this.checkPermission();
      if (!permission.granted) {
        return {
          data: null,
          error: 'Permisiunea pentru locație nu este acordată'
        };
      }

      // Verifică dacă serviciile de locație sunt activate
      const isEnabled = await this.isLocationEnabled();
      if (!isEnabled) {
        return {
          data: null,
          error: 'Serviciile de locație sunt dezactivate'
        };
      }

      // Obține locația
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

      return { data: locationData };

    } catch (error: any) {
      console.error('Error getting current location:', error);
      
      let errorMessage = 'Nu s-a putut obține locația curentă';
      
      if (error.code === 'E_LOCATION_TIMEOUT') {
        errorMessage = 'Timeout la obținerea locației. Te rugăm să încerci din nou.';
      } else if (error.code === 'E_LOCATION_UNAVAILABLE') {
        errorMessage = 'Locația nu este disponibilă în acest moment.';
      }

      return {
        data: null,
        error: errorMessage
      };
    }
  }

  /**
   * Calculează distanța între două coordonate (în metri)
   */
  static calculateDistance(coord1: LocationCoordinates, coord2: LocationCoordinates): number {
    const R = 6371e3; // Raza Pământului în metri
    const φ1 = coord1.latitude * Math.PI / 180;
    const φ2 = coord2.latitude * Math.PI / 180;
    const Δφ = (coord2.latitude - coord1.latitude) * Math.PI / 180;
    const Δλ = (coord2.longitude - coord1.longitude) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Creează o regiune pentru hartă bazată pe coordonate
   */
  static createMapRegion(
    coordinates: LocationCoordinates,
    latitudeDelta: number = 0.01,
    longitudeDelta: number = 0.01
  ): MapRegion {
    return {
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      latitudeDelta,
      longitudeDelta,
    };
  }

  /**
   * Formatează coordonatele pentru afișare
   */
  static formatCoordinates(coordinates: LocationCoordinates): string {
    const lat = coordinates.latitude.toFixed(6);
    const lng = coordinates.longitude.toFixed(6);
    return `${lat}, ${lng}`;
  }

  /**
   * Verifică dacă coordonatele sunt valide
   */
  static isValidCoordinates(coordinates: LocationCoordinates): boolean {
    return (
      coordinates.latitude >= -90 &&
      coordinates.latitude <= 90 &&
      coordinates.longitude >= -180 &&
      coordinates.longitude <= 180
    );
  }

  /**
   * Obține adresa din coordonate (geocoding invers)
   */
  static async getAddressFromCoordinates(coordinates: LocationCoordinates): Promise<{ address: string | null; error?: string }> {
    try {
      const permission = await this.checkPermission();
      if (!permission.granted) {
        return {
          address: null,
          error: 'Permisiunea pentru locație nu este acordată'
        };
      }

      const addresses = await Location.reverseGeocodeAsync({
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      });

      if (addresses.length > 0) {
        const address = addresses[0];
        const formattedAddress = [
          address.street,
          address.city,
          address.region,
          address.country
        ].filter(Boolean).join(', ');

        return { address: formattedAddress || 'Adresă necunoscută' };
      }

      return { address: 'Adresă necunoscută' };

    } catch (error) {
      console.error('Error getting address from coordinates:', error);
      return {
        address: null,
        error: 'Nu s-a putut obține adresa pentru aceste coordonate'
      };
    }
  }
}