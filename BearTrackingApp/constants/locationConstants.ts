/**
 * Constante pentru funcționalitățile de locație
 */

// Configurări pentru precizia locației
export const LOCATION_ACCURACY = {
  LOW: 'low' as const,
  BALANCED: 'balanced' as const,
  HIGH: 'high' as const,
  HIGHEST: 'highest' as const,
} as const;

// Intervale de timp pentru urmărirea locației (în milisecunde)
export const LOCATION_INTERVALS = {
  FAST: 1000,      // 1 secundă - pentru urmărire intensivă
  NORMAL: 5000,    // 5 secunde - pentru urmărire normală
  SLOW: 15000,     // 15 secunde - pentru economisirea bateriei
  VERY_SLOW: 60000, // 1 minut - pentru urmărire în background
} as const;

// Distanțe minime pentru actualizarea locației (în metri)
export const LOCATION_DISTANCES = {
  PRECISE: 1,      // 1 metru - foarte precis
  NORMAL: 10,      // 10 metri - normal
  COARSE: 50,      // 50 metri - pentru economisirea bateriei
  VERY_COARSE: 100, // 100 metri - foarte economic
} as const;

// Tipuri de markeri pentru hartă
export const MARKER_TYPES = {
  CURRENT_LOCATION: 'current',
  BEAR_SIGHTING: 'bear',
  USER_LOCATION: 'user',
  POI: 'poi',
  EMERGENCY: 'emergency',
} as const;

// Culori pentru markeri
export const MARKER_COLORS = {
  [MARKER_TYPES.CURRENT_LOCATION]: '#007AFF',
  [MARKER_TYPES.BEAR_SIGHTING]: '#FF3B30',
  [MARKER_TYPES.USER_LOCATION]: '#34C759',
  [MARKER_TYPES.POI]: '#FF9500',
  [MARKER_TYPES.EMERGENCY]: '#FF2D92',
} as const;

// Niveluri de zoom pentru hartă
export const MAP_ZOOM_LEVELS = {
  WORLD: 0.1,      // Vedere globală
  COUNTRY: 0.05,   // Nivel țară
  REGION: 0.01,    // Nivel regiune
  CITY: 0.005,     // Nivel oraș
  NEIGHBORHOOD: 0.001, // Nivel cartier
  STREET: 0.0005,  // Nivel stradă
  BUILDING: 0.0001, // Nivel clădire
} as const;

// Limite pentru validarea coordonatelor
export const COORDINATE_LIMITS = {
  LATITUDE: {
    MIN: -90,
    MAX: 90,
  },
  LONGITUDE: {
    MIN: -180,
    MAX: 180,
  },
} as const;

// Constante pentru calculele geografice
export const GEO_CONSTANTS = {
  EARTH_RADIUS_METERS: 6371000, // Raza Pământului în metri
  EARTH_RADIUS_KM: 6371,        // Raza Pământului în kilometri
  METERS_PER_DEGREE: 111320,    // Metri aproximativi per grad
} as const;

// Praguri pentru calitatea locației
export const LOCATION_QUALITY = {
  EXCELLENT: {
    MAX_ACCURACY: 5,
    COLOR: '#34C759',
    LABEL: 'Excelentă',
  },
  GOOD: {
    MAX_ACCURACY: 20,
    COLOR: '#30D158',
    LABEL: 'Bună',
  },
  FAIR: {
    MAX_ACCURACY: 50,
    COLOR: '#FF9500',
    LABEL: 'Acceptabilă',
  },
  POOR: {
    MAX_ACCURACY: 100,
    COLOR: '#FF6B35',
    LABEL: 'Slabă',
  },
  VERY_POOR: {
    MAX_ACCURACY: Infinity,
    COLOR: '#FF3B30',
    LABEL: 'Foarte slabă',
  },
} as const;

// Mesaje pentru utilizatori
export const LOCATION_MESSAGES = {
  PERMISSION_REQUIRED: 'Pentru a folosi funcționalitățile de locație, aplicația are nevoie de permisiunea pentru locație.',
  PERMISSION_DENIED: 'Permisiunea pentru locație a fost refuzată. Te rugăm să o acorzi pentru a continua.',
  PERMISSION_DENIED_PERMANENTLY: 'Permisiunea pentru locație a fost refuzată permanent. Te rugăm să o activezi din setările aplicației.',
  LOCATION_SERVICES_DISABLED: 'Serviciile de locație sunt dezactivate. Te rugăm să le activezi din setările dispozitivului.',
  LOCATION_UNAVAILABLE: 'Locația nu este disponibilă în acest moment. Te rugăm să încerci din nou.',
  LOCATION_TIMEOUT: 'Timeout la obținerea locației. Te rugăm să încerci din nou.',
  LOCATION_ERROR: 'A apărut o eroare la obținerea locației.',
} as const;

// Configurări pentru diferite scenarii de utilizare
export const LOCATION_SCENARIOS = {
  NAVIGATION: {
    accuracy: LOCATION_ACCURACY.HIGHEST,
    timeInterval: LOCATION_INTERVALS.FAST,
    distanceInterval: LOCATION_DISTANCES.PRECISE,
  },
  TRACKING: {
    accuracy: LOCATION_ACCURACY.HIGH,
    timeInterval: LOCATION_INTERVALS.NORMAL,
    distanceInterval: LOCATION_DISTANCES.NORMAL,
  },
  MONITORING: {
    accuracy: LOCATION_ACCURACY.BALANCED,
    timeInterval: LOCATION_INTERVALS.SLOW,
    distanceInterval: LOCATION_DISTANCES.COARSE,
  },
  BACKGROUND: {
    accuracy: LOCATION_ACCURACY.LOW,
    timeInterval: LOCATION_INTERVALS.VERY_SLOW,
    distanceInterval: LOCATION_DISTANCES.VERY_COARSE,
  },
} as const;

// Coordonate pentru România (pentru testare și fallback)
export const ROMANIA_COORDINATES = {
  CENTER: {
    latitude: 45.9432,
    longitude: 24.9668,
  },
  BUCHAREST: {
    latitude: 44.4268,
    longitude: 26.1025,
  },
  CLUJ: {
    latitude: 46.7712,
    longitude: 23.6236,
  },
  TIMISOARA: {
    latitude: 45.7489,
    longitude: 21.2087,
  },
  IASI: {
    latitude: 47.1585,
    longitude: 27.6014,
  },
  CONSTANTA: {
    latitude: 44.1598,
    longitude: 28.6348,
  },
} as const;

// Export pentru utilizare în alte fișiere
export type LocationAccuracy = typeof LOCATION_ACCURACY[keyof typeof LOCATION_ACCURACY];
export type MarkerType = typeof MARKER_TYPES[keyof typeof MARKER_TYPES];
export type LocationScenario = keyof typeof LOCATION_SCENARIOS;