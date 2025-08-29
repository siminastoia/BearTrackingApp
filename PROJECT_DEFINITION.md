# Bear Tracking App - Project Definition

## Overview
A React Native mobile application for bear tracking and emergency reporting with real-time notifications, offline capabilities, and role-based access control. The app enables users to report bear sightings, receive proximity alerts, and access emergency assistance through multiple channels.

## System Architecture

```mermaid
flowchart TD
  subgraph Mobile App (Expo RN)
    A[Map Screen] --> B[Report Form]
    A --> C[AI Help (Local KB + ChatGPT fallback)]
    B -->|online| D[Supabase REST/JS]
    B -->|offline| E[SQLite Queue + SMS composer]
    F[Sync Engine (NetInfo + retry)] --> D
    A --> G[Location + Permissions]
    H[Push Reg] --> D
  end
  subgraph Supabase
    D --> DB[(Postgres)]
    DB -->|RLS| V1[(View/Function publică fără PII)]
    DB <--> RT[(Realtime)]
    DB --> TRG{Trigger: new report}
    TRG --> EF[Edge Function: notify-radius]
    EF --> ExpoPush[Expo/FCM/APNS]
  end
  ExpoPush -->|push| MobileApp[(Toate device-urile)]
```

## Core Workflows

### Online Flow (Flux online)
1. **User BASIC** → Report Form → `bear_reports.insert` (via Supabase JS)
2. **Database Trigger** → Edge Function `notify-radius` → calculează rază (Haversine) pe `profiles.last_location` → trimite push ≤10 km
3. **BASIC users** văd doar date publice din funcția publică (fără PII)
4. **Autoritățile** văd tot (RLS) și pot modifica status/șterge rapoarte

### Offline Flow (Flux offline)
1. **Fără internet**: Report Form salvează în SQLite Queue + compune SMS către Salvamont (cu PII)
2. **La reconectare**: Sync Engine trimite coada la Supabase
3. **Dacă s-a trimis SMS**: marchează raportul cu `source='sms_offline'`
4. **Notificările** pentru alții se declanșează abia la sincronizare

## Technical Stack

### Frontend
- **Framework**: React Native 0.79.5 with Expo 53.0.20
- **Language**: TypeScript ~5.8.3
- **Maps**: react-native-maps 1.20.1
- **Location**: expo-location ^18.1.6
- **Storage**: @react-native-async-storage/async-storage 2.1.2
- **State Management**: React Context API

### Backend
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime
- **Push Notifications**: Expo Push Notifications
- **Edge Functions**: Supabase Edge Functions (Deno)

### Offline Capabilities
- **Local Storage**: SQLite for offline queue
- **Network Detection**: NetInfo for connectivity monitoring
- **SMS Fallback**: Native SMS composer for emergency situations
- **Sync Engine**: Automatic retry mechanism with exponential backoff

## Key Features

### 🗺️ Map & Location
- Interactive map with bear sighting markers
- Real-time GPS tracking with permission handling
- Location utilities (distance calculation, formatting)
- Geofencing for proximity alerts

### 📱 Reporting System
- Bear sighting report form with photo upload
- Offline reporting with SMS fallback
- Report status tracking and updates
- Emergency contact integration

### 🔔 Notification System
- Real-time push notifications for nearby reports
- Proximity-based alerts (≤10 km radius)
- Role-based notification filtering
- Offline notification queuing

### 👤 User Management
- Email/password authentication
- User profiles with emergency information
- Role-based access control (User, Admin, SuperAdmin)
- Profile management with blood type and emergency contacts

### 🤖 AI Assistant
- Local knowledge base for bear safety
- ChatGPT fallback for complex queries
- Context-aware emergency guidance
- Multilingual support (Romanian/English)

## Database Schema

### Core Tables
- `profiles`: User profiles with emergency info and roles
- `bear_reports`: Bear sighting reports with location and status
- `notifications`: Push notification history
- `offline_queue`: Pending offline reports

### Security
- **Row Level Security (RLS)** for data protection
- **Role-based permissions** for data access
- **Public views** without PII for basic users
- **Admin functions** for report management

## Development Setup

### Prerequisites
- Node.js 18+
- Expo CLI
- iOS Simulator / Android Emulator
- Supabase account

### Installation
```bash
# Install dependencies
cd BearTrackingApp && npm install --legacy-peer-deps

# Start development server
expo start

# Run on platforms
npm run ios     # iOS
npm run android # Android
npm run web     # Web
```

### Environment Configuration
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
EXPO_PUBLIC_OPENAI_API_KEY=your_openai_key
```

## Project Structure

```
BearTrackingApp/
├── App.tsx                 # Main application component
├── screens/               # Application screens
│   ├── MapScreen.tsx      # Main map interface
│   ├── ReportScreen.tsx   # Bear reporting form
│   ├── ProfileScreen.tsx  # User profile management
│   └── AdminScreen.tsx    # Admin panel
├── components/            # Reusable UI components
├── contexts/              # React contexts
│   ├── AuthContext.tsx    # Authentication state
│   ├── ProfileContext.tsx # User profile management
│   └── LocationContext.tsx # Location services
├── services/              # API integrations
│   ├── supabase.ts        # Supabase client
│   ├── profileService.ts  # Profile operations
│   └── reportService.ts   # Report operations
├── database/              # Database setup
├── utils/                 # Utility functions
├── types/                 # TypeScript definitions
└── assets/               # Static assets
```

## Deployment

### Mobile App
- **iOS**: App Store via Expo Application Services (EAS)
- **Android**: Google Play Store via EAS
- **Testing**: Expo Go for development builds

### Backend
- **Database**: Supabase hosted PostgreSQL
- **Edge Functions**: Deployed via Supabase CLI
- **Push Notifications**: Expo Push Service

## Security Considerations

### Data Protection
- End-to-end encryption for sensitive data
- PII filtering in public views
- Secure token storage
- Location data anonymization

### Access Control
- Role-based permissions (User/Admin/SuperAdmin)
- Row Level Security policies
- API rate limiting
- Input validation and sanitization

## Monitoring & Analytics

### Performance
- Real-time error tracking
- Location accuracy monitoring
- Network connectivity metrics
- Battery usage optimization

### Usage Analytics
- Report submission rates
- User engagement metrics
- Notification effectiveness
- Offline usage patterns

## Future Enhancements

### Planned Features
- Multi-language support expansion
- Advanced AI recommendations
- Weather integration
- Social features (user groups)
- Advanced analytics dashboard

### Technical Improvements
- GraphQL API migration
- Enhanced offline capabilities
- Performance optimizations
- Automated testing suite

## Contributing

### Development Guidelines
- TypeScript strict mode
- ESLint + Prettier configuration
- Conventional commit messages
- Pull request reviews required

### Testing Strategy
- Unit tests for utilities
- Integration tests for services
- Manual testing for UI/UX
- End-to-end testing for critical flows

---

**Last Updated**: January 2025  
**Version**: 1.0.0  
**Maintainer**: Bear Tracking Team