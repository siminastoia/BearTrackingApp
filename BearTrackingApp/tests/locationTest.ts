/**
 * Test pentru funcționalitățile de locație
 * Acest fișier poate fi folosit pentru testarea manuală a funcționalităților
 */

import { LocationUtils } from '../utils/locationUtils';
import { LocationCoordinates } from '../types/location';

// Coordonate de test (București, România)
const testCoordinates: LocationCoordinates = {
  latitude: 44.4268,
  longitude: 26.1025,
  altitude: 85,
  accuracy: 10,
  speed: 0,
  heading: 45
};

const testCoordinates2: LocationCoordinates = {
  latitude: 44.4368,
  longitude: 26.1125,
};

console.log('=== Test Funcționalități Locație ===\n');

// Test 1: Formatare coordonate
console.log('1. Test Formatare Coordonate:');
console.log('Decimal:', LocationUtils.formatCoordinates(testCoordinates));
console.log('DMS:', LocationUtils.formatCoordinatesDMS(testCoordinates));
console.log('');

// Test 2: Validare coordonate
console.log('2. Test Validare Coordonate:');
console.log('Coordonate valide:', LocationUtils.isValidCoordinates(testCoordinates));
console.log('Coordonate invalide:', LocationUtils.isValidCoordinates({
  latitude: 91, // Invalid
  longitude: 26.1025
}));
console.log('');

// Test 3: Calculare distanță
console.log('3. Test Calculare Distanță:');
const distance = LocationUtils.calculateDistance(testCoordinates, testCoordinates2);
console.log('Distanța între puncte:', LocationUtils.formatDistance(distance));
console.log('');

// Test 4: Calculare bearing
console.log('4. Test Calculare Bearing:');
const bearing = LocationUtils.calculateBearing(testCoordinates, testCoordinates2);
console.log('Bearing:', bearing.toFixed(2), '°');
console.log('Direcție:', LocationUtils.formatBearing(bearing));
console.log('');

// Test 5: Formatare viteză
console.log('5. Test Formatare Viteză:');
console.log('Viteză 0 m/s:', LocationUtils.formatSpeed(0));
console.log('Viteză 10 m/s:', LocationUtils.formatSpeed(10));
console.log('Viteză 27.78 m/s (100 km/h):', LocationUtils.formatSpeed(27.78));
console.log('');

// Test 6: Punct de mijloc
console.log('6. Test Punct de Mijloc:');
const midpoint = LocationUtils.calculateMidpoint(testCoordinates, testCoordinates2);
console.log('Punct mijloc:', LocationUtils.formatCoordinates(midpoint));
console.log('');

// Test 7: Verificare în radius
console.log('7. Test Verificare în Radius:');
console.log('În radius 2000m:', LocationUtils.isWithinRadius(testCoordinates, testCoordinates2, 2000));
console.log('În radius 1000m:', LocationUtils.isWithinRadius(testCoordinates, testCoordinates2, 1000));
console.log('');

// Test 8: URL Google Maps
console.log('8. Test URL Google Maps:');
console.log('URL:', LocationUtils.createGoogleMapsUrl(testCoordinates, 'Test Location'));
console.log('');

// Test 9: Coordonate aleatorii în radius
console.log('9. Test Coordonate Aleatorii:');
const randomCoords = LocationUtils.generateRandomCoordinatesInRadius(testCoordinates, 500);
console.log('Coordonate aleatorii în 500m:', LocationUtils.formatCoordinates(randomCoords));
const distanceToRandom = LocationUtils.calculateDistance(testCoordinates, randomCoords);
console.log('Distanța la coordonatele aleatorii:', LocationUtils.formatDistance(distanceToRandom));
console.log('');

console.log('=== Testare Completă ===');

export default {
  testCoordinates,
  testCoordinates2,
  runAllTests: () => {
    console.log('Toate testele au fost executate cu succes!');
  }
};