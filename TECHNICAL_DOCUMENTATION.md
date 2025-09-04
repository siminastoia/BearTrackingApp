# Bear Tracking App - Comprehensive Technical Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Core Components](#core-components)
6. [Database Schema](#database-schema)
7. [Authentication & Authorization](#authentication--authorization)
8. [Features & Functionality](#features--functionality)
9. [API Integration](#api-integration)
10. [Testing Strategy](#testing-strategy)
11. [Deployment & Configuration](#deployment--configuration)
12. [Development Workflow](#development-workflow)

## Project Overview

The Bear Tracking App is a comprehensive React Native mobile application designed for wildlife management and public safety. It enables users to report bear sightings, track locations, and provides authorities with tools to manage wildlife incidents effectively.

### Key Objectives
- **Public Safety**: Enable citizens to report bear encounters quickly and safely
- **Wildlife Management**: Provide authorities with real-time data for wildlife management decisions
- **Emergency Response**: Facilitate rapid response to dangerous wildlife situations
- **Data Collection**: Gather comprehensive data on bear populations and behavior patterns

### Target Users
- **Public Users**: Citizens who encounter bears and need to report sightings
- **Authority Users**: Wildlife officers, park rangers, and emergency responders
- **Admin Users**: System administrators managing the platform

## Architecture

### High-Level Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Mobile App    │    │   Supabase      │    │  External APIs  │
│  (React Native) │◄──►│   Backend       │◄──►│  (OpenAI, SMS)  │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
    ┌────▼────┐             ┌────▼────┐             ┌────▼────┐
    │ Local   │             │Database │             │ Third   │
    │ Storage │             │(PostgreSQL)│          │ Party   │
    │(SQLite) │             │         │             │Services │
    └─────────┘             └─────────┘             └─────────┘
```

### Application Flow
1. **Authentication Layer**: User login/registration via Supabase Auth
2. **Profile Management**: User profile creation and role assignment
3. **Location Services**: GPS tracking and map integration
4. **Reporting System**: Bear incident reporting with AI assistance
5. **Data Synchronization**: Online/offline data sync with local SQLite
6. **Notification System**: SMS alerts and push notifications

## Technology Stack

### Frontend Framework
- **React Native**: 0.79.5
- **Expo**: 53.0.22
- **TypeScript**: ~5.8.3
- **React**: 19.0.0

### UI/UX Libraries
- **React Native Elements**: 3.4.3 - UI component library
- **React Native Vector Icons**: 10.0.3 - Icon system
- **React Native Safe Area Context**: 5.4.0 - Safe area handling
- **React Native Gesture Handler**: 2.24.0 - Touch gestures

### Location & Maps
- **React Native Maps**: 1.20.1 - Map visualization
- **Expo Location**: 18.1.6 - GPS and location services

### Backend & Database
- **Supabase**: 2.51.0 - Backend-as-a-Service
- **PostgreSQL**: Database (via Supabase)
- **Expo SQLite**: 15.2.14 - Local database for offline support

### State Management
- **React Context API**: Global state management
- **AsyncStorage**: 2.1.2 - Local data persistence

### External Integrations
- **OpenAI**: 5.16.0 - AI assistant for report enhancement
- **Expo SMS**: 13.1.4 - SMS notifications
- **NetInfo**: 11.4.1 - Network connectivity monitoring

### Development Tools
- **Babel**: 7.25.2 - JavaScript transpiler
- **TypeScript**: Type safety and development experience

## Project Structure

```
BearTrackingApp/
├── components/           # Reusable UI components
│   ├── AnnouncementCard.tsx
│   ├── BearReportForm.tsx
│   ├── BottomTabNavigation.tsx
│   ├── EnhancedBearReportForm.tsx
│   ├── NetworkStatusIndicator.tsx
│   ├── ReportDateFilter.tsx
│   ├── ReportForm.tsx
│   └── ReportStatusDropdown.tsx
├── contexts/            # React Context providers
│   ├── AuthContext.tsx
│   ├── LocationContext.tsx
│   ├── ProfileContext.tsx
│   └── ReportContext.tsx
├── screens/             # Application screens
│   ├── AIAssistantScreen.tsx
│   ├── AuthScreen.tsx
│   ├── CreateAnnouncementScreen.tsx
│   ├── HomeScreen.tsx
│   ├── MainScreen.tsx
│   ├── MapScreen.tsx
│   ├── ProfileEditScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── ProfileSetupScreen.tsx
│   └── ReportsScreen.tsx
├── services/            # API and business logic
│   ├── announcementService.ts
│   ├── authService.ts
│   ├── hybridReportService.ts
│   ├── locationService.ts
│   ├── openAIService.ts
│   ├── reportService.ts
│   └── smsService.ts
├── hooks/               # Custom React hooks
│   ├── useLocation.ts
│   ├── useNetworkStatus.ts
│   └── useRoleAccess.ts
├── utils/               # Utility functions
│   ├── aiResponseGenerator.ts
│   ├── locationUtils.ts
│   └── networkUtils.ts
├── types/               # TypeScript type definitions
│   ├── announcement.ts
│   ├── auth.ts
│   ├── location.ts
│   ├── profile.ts
│   └── report.ts
├── constants/           # Application constants
│   ├── aiAssistant.ts
│   └── apiConfig.ts
├── database/            # Database schemas and migrations
│   ├── setup_announcements.sql
│   ├── bear_reports_authority_access.sql
│   └── [various migration files]
├── lib/                 # Core libraries
│   └── sqlite.ts
└── tests/               # Test files
    └── navigationTest.ts
```

## Core Components

### 1. Authentication System (`contexts/AuthContext.tsx`)
```typescript
interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}
```

**Features:**
- Supabase authentication integration
- Persistent login state
- Error handling and loading states
- Automatic session management

### 2. Profile Management (`contexts/ProfileContext.tsx`)
```typescript
interface ProfileContextType {
  profile: Profile | null;
  hasProfile: boolean;
  loading: boolean;
  createProfile: (profileData: CreateProfileData) => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
}
```

**Features:**
- User profile creation and management
- Role-based access control (Public, Authority, Admin)
- Emergency contact information
- Profile validation and updates

### 3. Location Services (`contexts/LocationContext.tsx`)
```typescript
interface LocationContextType {
  location: Location | null;
  loading: boolean;
  error: string | null;
  requestPermission: () => Promise<boolean>;
  getCurrentLocation: () => Promise<Location | null>;
  watchLocation: () => void;
  stopWatching: () => void;
}
```

**Features:**
- GPS location tracking
- Permission management
- Real-time location updates
- Location accuracy monitoring

### 4. Report Management (`contexts/ReportContext.tsx`)
```typescript
interface ReportContextType {
  reports: Report[];
  loading: boolean;
  createReport: (reportData: CreateReportData) => Promise<void>;
  updateReport: (id: string, updates: Partial<Report>) => Promise<void>;
  deleteReport: (id: string) => Promise<void>;
  fetchReports: () => Promise<void>;
}
```

**Features:**
- Bear incident reporting
- Report status management
- Offline report storage
- Data synchronization

## Database Schema

### Core Tables

#### 1. Profiles Table
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  role user_role DEFAULT 'public',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 2. Bear Reports Table
```sql
CREATE TABLE bear_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  location_latitude DOUBLE PRECISION NOT NULL,
  location_longitude DOUBLE PRECISION NOT NULL,
  location_description TEXT,
  bear_description TEXT,
  behavior_description TEXT,
  threat_level threat_level_enum NOT NULL,
  status report_status DEFAULT 'pending',
  photos TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 3. Announcements Table
```sql
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority announcement_priority DEFAULT 'normal',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);
```

### Enums and Types
```sql
CREATE TYPE user_role AS ENUM ('public', 'authority', 'admin');
CREATE TYPE threat_level_enum AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE report_status AS ENUM ('pending', 'investigating', 'resolved', 'false_alarm');
CREATE TYPE announcement_priority AS ENUM ('low', 'normal', 'high', 'urgent');
```

### Row Level Security (RLS)
- **Profiles**: Users can only access their own profile data
- **Bear Reports**: Public users see their own reports; authorities see all reports
- **Announcements**: All users can read; only authorities can create/modify

## Authentication & Authorization

### Role-Based Access Control

#### Public Users
- Create and view their own bear reports
- View public announcements
- Access basic location and map features
- Use AI assistant for report enhancement

#### Authority Users
- View all bear reports in the system
- Update report statuses and add notes
- Create and manage announcements
- Access advanced reporting and analytics
- Send SMS notifications

#### Admin Users
- Full system access
- User management capabilities
- System configuration
- Database administration

### Security Features
- **Row Level Security (RLS)**: Database-level access control
- **JWT Authentication**: Secure token-based authentication
- **API Key Management**: Secure storage of external API keys
- **Data Encryption**: Sensitive data encryption at rest and in transit

## Features & Functionality

### 1. Bear Reporting System
- **Quick Report Creation**: Streamlined form for rapid incident reporting
- **Location Integration**: Automatic GPS coordinates with manual override
- **Photo Attachments**: Multiple photo uploads with compression
- **Threat Level Assessment**: Standardized threat level classification
- **AI Enhancement**: OpenAI integration for report improvement suggestions

### 2. Map Visualization
- **Interactive Maps**: Real-time bear sighting visualization
- **Clustering**: Report clustering for better map readability
- **Filtering**: Date range and threat level filtering
- **Heat Maps**: Density visualization of bear activity

### 3. Offline Support
- **Local Storage**: SQLite database for offline data storage
- **Sync Mechanism**: Automatic synchronization when online
- **Network Detection**: Real-time network status monitoring
- **Queue Management**: Offline action queuing and execution

### 4. AI Assistant
- **Report Enhancement**: AI-powered suggestions for report improvement
- **Behavior Analysis**: Bear behavior pattern analysis
- **Safety Recommendations**: Contextual safety advice
- **Natural Language Processing**: Intelligent text analysis and suggestions

### 5. Notification System
- **SMS Alerts**: Emergency SMS notifications for critical incidents
- **Push Notifications**: In-app notifications for updates
- **Announcement System**: Authority-to-public communication
- **Emergency Broadcasts**: Critical safety alerts

### 6. Authority Dashboard
- **Report Management**: Comprehensive report review and status updates
- **Analytics**: Bear activity trends and statistics
- **User Management**: Public user oversight and support
- **Communication Tools**: Direct communication with reporters

## API Integration

### Supabase Integration
```typescript
// Configuration
const supabaseUrl = 'your-supabase-url';
const supabaseAnonKey = 'your-supabase-anon-key';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Authentication
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password'
});

// Database Operations
const { data: reports } = await supabase
  .from('bear_reports')
  .select('*')
  .eq('user_id', userId);
```

### OpenAI Integration
```typescript
// AI Assistant Service
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const enhanceReport = async (reportText: string) => {
  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      {
        role: "system",
        content: "You are a wildlife expert assistant..."
      },
      {
        role: "user",
        content: reportText
      }
    ],
  });
  
  return completion.choices[0].message.content;
};
```

### SMS Service Integration
```typescript
// SMS Notification Service
import * as SMS from 'expo-sms';

const sendEmergencyAlert = async (phoneNumber: string, message: string) => {
  const isAvailable = await SMS.isAvailableAsync();
  if (isAvailable) {
    await SMS.sendSMSAsync([phoneNumber], message);
  }
};
```

## Testing Strategy

### Test Categories

#### 1. Unit Tests
- Component rendering tests
- Service function tests
- Utility function validation
- Context provider tests

#### 2. Integration Tests
- API integration tests
- Database operation tests
- Authentication flow tests
- Location service tests

#### 3. End-to-End Tests
- Complete user workflows
- Cross-platform compatibility
- Performance testing
- Offline functionality tests

### Test Files Structure
```
tests/
├── components/
├── services/
├── utils/
├── integration/
└── e2e/
```

### Testing Tools
- **Jest**: JavaScript testing framework
- **React Native Testing Library**: Component testing
- **Detox**: End-to-end testing (planned)
- **Manual Testing Scripts**: Custom validation scripts

## Deployment & Configuration

### Environment Configuration
```bash
# .env.example
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_api_key
MAPS_API_KEY=your_google_maps_api_key
```

### Build Configuration
```json
// app.json
{
  "expo": {
    "name": "Bear Tracking App",
    "slug": "bear-tracking-app",
    "version": "1.0.0",
    "platforms": ["ios", "android"],
    "permissions": [
      "ACCESS_FINE_LOCATION",
      "ACCESS_COARSE_LOCATION",
      "CAMERA",
      "WRITE_EXTERNAL_STORAGE"
    ]
  }
}
```

### Deployment Targets
- **Development**: Expo Go app for testing
- **Staging**: Expo Development Build
- **Production**: App Store and Google Play Store

## Development Workflow

### Getting Started
```bash
# Clone repository
git clone <repository-url>
cd BearTrackingApp

# Install dependencies
npm install --legacy-peer-deps

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm start
```

### Development Commands
```bash
# Start Expo development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web browser
npm run web

# Type checking
npx tsc --noEmit

# Linting
npx eslint . --ext .ts,.tsx
```

### Code Quality Standards
- **TypeScript**: Strict type checking enabled
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Husky**: Pre-commit hooks for quality checks

### Git Workflow
1. **Feature Branches**: Create feature branches from main
2. **Pull Requests**: Code review process
3. **Testing**: Automated testing on PR creation
4. **Deployment**: Automated deployment on merge to main

### Performance Optimization
- **Code Splitting**: Lazy loading of screens and components
- **Image Optimization**: Automatic image compression
- **Bundle Analysis**: Regular bundle size monitoring
- **Memory Management**: Proper cleanup of listeners and subscriptions

### Security Considerations
- **API Key Security**: Environment variable management
- **Data Validation**: Input sanitization and validation
- **Authentication**: Secure token handling
- **Privacy**: User data protection and GDPR compliance

---

## Conclusion

The Bear Tracking App represents a comprehensive solution for wildlife management and public safety. Built with modern React Native technologies and integrated with powerful backend services, it provides a robust platform for bear incident reporting and management.

The application's architecture supports scalability, maintainability, and extensibility, making it suitable for deployment across various wildlife management scenarios. The combination of real-time location tracking, AI-enhanced reporting, and role-based access control creates a powerful tool for both public users and wildlife authorities.

For questions, support, or contributions, please refer to the project repository and documentation.