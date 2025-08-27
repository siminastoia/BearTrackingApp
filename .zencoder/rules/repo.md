---
description: Repository Information Overview
alwaysApply: true
---

# Bear Tracking App Information

## Summary
A React Native mobile application for bear tracking with user profiles, location tracking, and map visualization. The app allows users to register, create profiles with emergency information, and track their location on a map.

## Structure
The repository contains a main React Native Expo application with a wrapper project structure:
- **Root Project**: Contains basic setup and scripts to run the inner app
- **BearTrackingApp/**: Main application with all functionality

## Language & Runtime
**Language**: TypeScript/JavaScript
**Version**: TypeScript ~5.8.3
**Framework**: React Native 0.79.5 with Expo 53.0.20
**Build System**: Expo
**Package Manager**: npm

## Dependencies
**Main Dependencies**:
- expo: 53.0.20
- react: 19.0.0
- react-native: 0.79.5
- react-native-maps: 1.20.1
- expo-location: ^18.1.6
- @supabase/supabase-js: ^2.51.0
- @react-native-async-storage/async-storage: 2.1.2

**Development Dependencies**:
- @babel/core: ^7.25.2
- @types/react: ~19.0.10
- typescript: ~5.8.3

## Build & Installation
```bash
# Install dependencies
npm run install-deps
# or directly
cd BearTrackingApp && npm install --legacy-peer-deps

# Start the application
npm start
# or directly
cd BearTrackingApp && expo start

# Run on specific platforms
npm run ios     # iOS
npm run android # Android
npm run web     # Web
```

## Main Files & Resources
**Entry Points**:
- index.js: Root entry point
- BearTrackingApp/index.ts: Main app entry
- BearTrackingApp/App.tsx: Main application component

**Configuration**:
- BearTrackingApp/app.json: Expo configuration
- BearTrackingApp/tsconfig.json: TypeScript configuration

**Key Directories**:
- BearTrackingApp/screens/: Application screens
- BearTrackingApp/components/: Reusable UI components
- BearTrackingApp/contexts/: React contexts for state management
- BearTrackingApp/services/: API and service integrations
- BearTrackingApp/database/: Database setup and configuration

## Features
**User Authentication**:
- Email/password authentication via Supabase
- User profile management

**Location Tracking**:
- GPS location tracking with expo-location
- Permission handling for location access
- Map visualization with react-native-maps
- Location utilities for distance calculation and formatting

**Database**:
- Supabase backend integration
- User profiles with emergency information
- Row Level Security (RLS) for data protection

## Testing
**Approach**: Manual testing with utility functions
**Test Location**: BearTrackingApp/tests/
**Test Files**: locationTest.ts for location functionality testing

## Platform Support
- iOS 11.0+ with required location permissions
- Android API Level 21+ (Android 5.0) with location permissions
- Expo SDK 49+ compatibility