import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { LocationData, LocationPermissionStatus, LocationError, MarkerData } from '../types/location';
import { LocationService } from '../services/locationService';
import { useLocation } from '../hooks/useLocation';

interface LocationContextType {
  // Starea locației
  currentLocation: LocationData | null;
  loading: boolean;
  error: LocationError | null;
  permissionStatus: LocationPermissionStatus | null;
  
  // Funcții pentru gestionarea locației
  requestPermission: () => Promise<boolean>;
  getCurrentLocation: () => Promise<LocationData | null>;
  refreshLocation: () => Promise<void>;
  
  // Urmărirea locației
  isWatching: boolean;
  startWatching: () => void;
  stopWatching: () => void;
  
  // Markeri pentru hartă
  markers: MarkerData[];
  addMarker: (marker: MarkerData) => void;
  removeMarker: (markerId: string) => void;
  clearMarkers: () => void;
  updateMarker: (markerId: string, updates: Partial<MarkerData>) => void;
  
  // Utilități
  calculateDistance: (coord1: { latitude: number; longitude: number }, coord2: { latitude: number; longitude: number }) => number;
  formatCoordinates: (coordinates: { latitude: number; longitude: number }) => string;
  getAddressFromCoordinates: (coordinates: { latitude: number; longitude: number }) => Promise<string | null>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const useLocationContext = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return context;
};

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [markers, setMarkers] = useState<MarkerData[]>([]);
  
  const {
    location: currentLocation,
    loading,
    error,
    permissionStatus,
    requestPermission,
    getCurrentLocation,
    watchLocation,
    stopWatching,
    isWatching,
  } = useLocation();

  const refreshLocation = useCallback(async () => {
    await getCurrentLocation();
  }, [getCurrentLocation]);

  const startWatching = useCallback(() => {
    watchLocation();
  }, [watchLocation]);

  const addMarker = useCallback((marker: MarkerData) => {
    setMarkers(prev => {
      // Verifică dacă marker-ul există deja
      const existingIndex = prev.findIndex(m => m.id === marker.id);
      if (existingIndex >= 0) {
        // Actualizează marker-ul existent
        const updated = [...prev];
        updated[existingIndex] = marker;
        return updated;
      }
      // Adaugă marker nou
      return [...prev, marker];
    });
  }, []);

  const removeMarker = useCallback((markerId: string) => {
    setMarkers(prev => prev.filter(marker => marker.id !== markerId));
  }, []);

  const clearMarkers = useCallback(() => {
    setMarkers([]);
  }, []);

  const updateMarker = useCallback((markerId: string, updates: Partial<MarkerData>) => {
    setMarkers(prev => prev.map(marker => 
      marker.id === markerId 
        ? { ...marker, ...updates }
        : marker
    ));
  }, []);

  const calculateDistance = useCallback((
    coord1: { latitude: number; longitude: number },
    coord2: { latitude: number; longitude: number }
  ): number => {
    return LocationService.calculateDistance(coord1, coord2);
  }, []);

  const formatCoordinates = useCallback((coordinates: { latitude: number; longitude: number }): string => {
    return LocationService.formatCoordinates(coordinates);
  }, []);

  const getAddressFromCoordinates = useCallback(async (
    coordinates: { latitude: number; longitude: number }
  ): Promise<string | null> => {
    const result = await LocationService.getAddressFromCoordinates(coordinates);
    return result.address;
  }, []);

  // Adaugă marker pentru locația curentă când se schimbă
  useEffect(() => {
    if (currentLocation) {
      const currentLocationMarker: MarkerData = {
        id: 'current-location',
        coordinate: currentLocation.coords,
        title: 'Locația ta',
        description: `Actualizat la ${new Date(currentLocation.timestamp).toLocaleTimeString()}`,
        type: 'current',
      };
      
      addMarker(currentLocationMarker);
    }
  }, [currentLocation, addMarker]);

  const value: LocationContextType = {
    currentLocation,
    loading,
    error,
    permissionStatus,
    requestPermission,
    getCurrentLocation,
    refreshLocation,
    isWatching,
    startWatching,
    stopWatching,
    markers,
    addMarker,
    removeMarker,
    clearMarkers,
    updateMarker,
    calculateDistance,
    formatCoordinates,
    getAddressFromCoordinates,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};