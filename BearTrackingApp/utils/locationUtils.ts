import { LocationCoordinates } from '../types/location';

export class LocationUtils {
  /**
   * Calculează distanța între două puncte folosind formula Haversine
   * @param coord1 Prima coordonată
   * @param coord2 A doua coordonată
   * @returns Distanța în metri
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
   * Formatează coordonatele pentru afișare
   * @param coordinates Coordonatele de formatat
   * @param precision Numărul de zecimale (default: 6)
   * @returns String formatat cu coordonatele
   */
  static formatCoordinates(coordinates: LocationCoordinates, precision: number = 6): string {
    const lat = coordinates.latitude.toFixed(precision);
    const lng = coordinates.longitude.toFixed(precision);
    return `${lat}, ${lng}`;
  }

  /**
   * Formatează coordonatele în format DMS (Degrees, Minutes, Seconds)
   * @param coordinates Coordonatele de formatat
   * @returns String formatat în format DMS
   */
  static formatCoordinatesDMS(coordinates: LocationCoordinates): string {
    const formatDMS = (decimal: number, isLatitude: boolean): string => {
      const absolute = Math.abs(decimal);
      const degrees = Math.floor(absolute);
      const minutes = Math.floor((absolute - degrees) * 60);
      const seconds = ((absolute - degrees - minutes / 60) * 3600).toFixed(2);
      
      const direction = isLatitude 
        ? (decimal >= 0 ? 'N' : 'S')
        : (decimal >= 0 ? 'E' : 'W');
      
      return `${degrees}°${minutes}'${seconds}"${direction}`;
    };

    const lat = formatDMS(coordinates.latitude, true);
    const lng = formatDMS(coordinates.longitude, false);
    
    return `${lat}, ${lng}`;
  }

  /**
   * Verifică dacă coordonatele sunt valide
   * @param coordinates Coordonatele de verificat
   * @returns true dacă coordonatele sunt valide
   */
  static isValidCoordinates(coordinates: LocationCoordinates): boolean {
    return (
      coordinates.latitude >= -90 &&
      coordinates.latitude <= 90 &&
      coordinates.longitude >= -180 &&
      coordinates.longitude <= 180 &&
      !isNaN(coordinates.latitude) &&
      !isNaN(coordinates.longitude)
    );
  }

  /**
   * Calculează bearing-ul (direcția) între două puncte
   * @param coord1 Prima coordonată
   * @param coord2 A doua coordonată
   * @returns Bearing-ul în grade (0-360)
   */
  static calculateBearing(coord1: LocationCoordinates, coord2: LocationCoordinates): number {
    const φ1 = coord1.latitude * Math.PI / 180;
    const φ2 = coord2.latitude * Math.PI / 180;
    const Δλ = (coord2.longitude - coord1.longitude) * Math.PI / 180;

    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

    const θ = Math.atan2(y, x);

    return (θ * 180 / Math.PI + 360) % 360;
  }

  /**
   * Formatează bearing-ul în direcție cardinală
   * @param bearing Bearing-ul în grade
   * @returns Direcția cardinală (N, NE, E, SE, S, SW, W, NW)
   */
  static formatBearing(bearing: number): string {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(bearing / 45) % 8;
    return directions[index];
  }

  /**
   * Formatează distanța pentru afișare
   * @param distance Distanța în metri
   * @returns String formatat cu unitatea corespunzătoare
   */
  static formatDistance(distance: number): string {
    if (distance < 1000) {
      return `${Math.round(distance)} m`;
    } else {
      return `${(distance / 1000).toFixed(1)} km`;
    }
  }

  /**
   * Formatează viteza pentru afișare
   * @param speed Viteza în m/s
   * @returns String formatat în km/h
   */
  static formatSpeed(speed: number): string {
    const kmh = speed * 3.6;
    return `${kmh.toFixed(1)} km/h`;
  }

  /**
   * Calculează punctul de mijloc între două coordonate
   * @param coord1 Prima coordonată
   * @param coord2 A doua coordonată
   * @returns Coordonatele punctului de mijloc
   */
  static calculateMidpoint(coord1: LocationCoordinates, coord2: LocationCoordinates): LocationCoordinates {
    const φ1 = coord1.latitude * Math.PI / 180;
    const φ2 = coord2.latitude * Math.PI / 180;
    const Δλ = (coord2.longitude - coord1.longitude) * Math.PI / 180;
    const λ1 = coord1.longitude * Math.PI / 180;

    const Bx = Math.cos(φ2) * Math.cos(Δλ);
    const By = Math.cos(φ2) * Math.sin(Δλ);

    const φ3 = Math.atan2(Math.sin(φ1) + Math.sin(φ2), Math.sqrt((Math.cos(φ1) + Bx) * (Math.cos(φ1) + Bx) + By * By));
    const λ3 = λ1 + Math.atan2(By, Math.cos(φ1) + Bx);

    return {
      latitude: φ3 * 180 / Math.PI,
      longitude: λ3 * 180 / Math.PI,
    };
  }

  /**
   * Verifică dacă un punct se află într-un anumit radius față de un alt punct
   * @param center Punctul central
   * @param point Punctul de verificat
   * @param radius Raza în metri
   * @returns true dacă punctul se află în radius
   */
  static isWithinRadius(center: LocationCoordinates, point: LocationCoordinates, radius: number): boolean {
    const distance = this.calculateDistance(center, point);
    return distance <= radius;
  }

  /**
   * Generează coordonate aleatorii într-un anumit radius față de un punct central
   * @param center Punctul central
   * @param radius Raza în metri
   * @returns Coordonate aleatorii
   */
  static generateRandomCoordinatesInRadius(center: LocationCoordinates, radius: number): LocationCoordinates {
    const radiusInDegrees = radius / 111320; // Aproximativ 111320 metri per grad
    
    const u = Math.random();
    const v = Math.random();
    
    const w = radiusInDegrees * Math.sqrt(u);
    const t = 2 * Math.PI * v;
    
    const x = w * Math.cos(t);
    const y = w * Math.sin(t);
    
    return {
      latitude: center.latitude + y,
      longitude: center.longitude + x / Math.cos(center.latitude * Math.PI / 180),
    };
  }

  /**
   * Convertește coordonatele în format pentru URL-uri de hărți
   * @param coordinates Coordonatele de convertit
   * @returns String pentru URL-uri de hărți
   */
  static toMapUrl(coordinates: LocationCoordinates): string {
    return `${coordinates.latitude},${coordinates.longitude}`;
  }

  /**
   * Creează un URL pentru Google Maps
   * @param coordinates Coordonatele destinației
   * @param label Eticheta pentru marker (opțional)
   * @returns URL pentru Google Maps
   */
  static createGoogleMapsUrl(coordinates: LocationCoordinates, label?: string): string {
    const baseUrl = 'https://www.google.com/maps/search/';
    const coords = this.toMapUrl(coordinates);
    const labelParam = label ? `/${encodeURIComponent(label)}` : '';
    return `${baseUrl}${coords}${labelParam}`;
  }
}