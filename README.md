# 🐻 Bear Tracking App

A comprehensive React Native mobile application for wildlife management and public safety, specifically designed for bear encounter reporting and management in Romania.

[![React Native](https://img.shields.io/badge/React%20Native-0.79.5-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-53.0.22-black.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2.51.0-green.svg)](https://supabase.com/)

## 📱 Features

### 🔐 Authentication & User Management
- **Secure Authentication**: Email/password authentication via Supabase
- **Role-Based Access**: Public, Authority, and Admin user roles
- **Profile Management**: Comprehensive user profiles with emergency contacts
- **Account Security**: JWT-based authentication with automatic session management

### 📍 Location & Mapping
- **GPS Tracking**: Real-time location tracking with high accuracy
- **Interactive Maps**: Bear sighting visualization with clustering
- **Offline Maps**: Cached map data for offline usage
- **Location Permissions**: Proper permission handling for iOS and Android

### 🐻 Bear Reporting System
- **Quick Reporting**: Streamlined bear encounter reporting
- **Photo Attachments**: Multiple photo uploads with compression
- **Threat Assessment**: Standardized threat level classification
- **Status Tracking**: Report status management (Pending, Investigating, Resolved)
- **Offline Support**: Reports saved locally when offline, synced when online

### 🤖 AI Assistant
- **OpenAI Integration**: GPT-4 powered safety recommendations
- **Contextual Advice**: Location and situation-specific guidance
- **Romanian Language**: Specialized for Romanian wildlife and geography
- **Safety Focus**: Emphasis on human and wildlife safety

### 📢 Communication System
- **Announcements**: Authority-to-public communication system
- **SMS Notifications**: Emergency SMS alerts for critical incidents
- **Push Notifications**: In-app notifications for updates
- **Priority Levels**: Urgent, high, normal, and low priority messaging

### 🔄 Offline Capabilities
- **Local Database**: SQLite for offline data storage
- **Sync Mechanism**: Automatic synchronization when online
- **Network Detection**: Real-time connectivity monitoring
- **Queue Management**: Offline action queuing and execution

### 👮 Authority Dashboard
- **Report Management**: View and manage all bear reports
- **Status Updates**: Update report statuses and add notes
- **User Oversight**: Monitor public user activity
- **Analytics**: Bear activity trends and statistics

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React Native 0.79.5 with Expo 53.0.22
- **Language**: TypeScript 5.8.3
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Local Database**: SQLite for offline support
- **Maps**: React Native Maps with clustering
- **AI**: OpenAI GPT-4 integration
- **State Management**: React Context API
- **UI Components**: React Native Elements

### Project Structure
```
BearTrackingApp/
├── components/          # Reusable UI components
├── contexts/           # React Context providers
├── screens/            # Application screens
├── services/           # API and business logic
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript definitions
├── constants/          # App constants
├── database/           # Database schemas
└── tests/              # Test files
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development)
- Android Studio (for Android development)
- Supabase account
- OpenAI API key (optional, for AI features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/siminastoia/BearTrackingApp.git
   cd BearTrackingApp
   ```

2. **Install dependencies**
   ```bash
   cd BearTrackingApp
   npm install --legacy-peer-deps
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your actual values:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   EXPO_PUBLIC_OPENAI_API_KEY=your_openai_api_key
   EXPO_PUBLIC_MAPS_API_KEY=your_google_maps_api_key
   ```

4. **Set up Supabase database**
   - Create a new Supabase project
   - Run the SQL scripts from the `database/` folder
   - Configure Row Level Security (RLS) policies

5. **Start the development server**
   ```bash
   npm start
   ```

### Running on Different Platforms

```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Web Browser
npm run web
```

## 🗄️ Database Schema

### Core Tables

#### Profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  role user_role DEFAULT 'public',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Bear Reports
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
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Announcements
```sql
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority announcement_priority DEFAULT 'normal',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🔧 Configuration

### Supabase Setup
1. Create a new Supabase project
2. Copy your project URL and anon key to `.env`
3. Run database migrations from `database/` folder
4. Configure authentication settings
5. Set up Row Level Security policies

### OpenAI Integration
1. Get an OpenAI API key from [OpenAI Platform](https://platform.openai.com/)
2. Add the key to your `.env` file
3. The AI assistant will provide safety recommendations in Romanian

### Maps Configuration
1. Get a Google Maps API key (optional)
2. Add the key to your `.env` file
3. Enable required APIs: Maps SDK, Places API

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run specific test files
npm test -- --testPathPattern=components

# Run with coverage
npm test -- --coverage
```

### Test Categories
- **Unit Tests**: Component and utility function tests
- **Integration Tests**: API and database integration tests
- **E2E Tests**: Complete user workflow tests

### Manual Testing Scripts
The project includes several manual testing scripts:
```bash
# Test OpenAI integration
node BearTrackingApp/test-openai-simple.js

# Test database setup
node BearTrackingApp/test-database.js

# Test complete functionality
node BearTrackingApp/test-complete-implementation.js
```

## 📱 User Roles & Permissions

### 👤 Public Users
- Create and view their own bear reports
- Access AI assistant for safety advice
- View public announcements
- Use basic map and location features

### 👮 Authority Users
- View all bear reports in the system
- Update report statuses and add notes
- Create and manage public announcements
- Send SMS notifications for emergencies
- Access advanced analytics

### 🔧 Admin Users
- Full system access and configuration
- User management and role assignment
- Database administration
- System monitoring and maintenance

## 🔒 Security Features

- **Row Level Security (RLS)**: Database-level access control
- **JWT Authentication**: Secure token-based authentication
- **API Key Management**: Secure environment variable handling
- **Data Encryption**: Sensitive data protection
- **Input Validation**: Comprehensive data sanitization
- **Privacy Protection**: GDPR-compliant data handling

## 🌐 Deployment

### Development
```bash
npm start
```

### Production Build
```bash
# Create production build
expo build:android
expo build:ios

# Or using EAS Build
eas build --platform all
```

### Environment-Specific Configuration
- **Development**: Use Expo Go for testing
- **Staging**: Use Expo Development Build
- **Production**: Deploy to App Store and Google Play

## 📚 Documentation

- [Technical Documentation](TECHNICAL_DOCUMENTATION.md) - Comprehensive technical guide
- [API Documentation](BearTrackingApp/IMPLEMENTATION_SUMMARY.md) - API endpoints and usage
- [Database Documentation](BearTrackingApp/database/README_PERMISSIONS.md) - Database schema and permissions
- [AI Integration Guide](CHATGPT_INTEGRATION_GUIDE.md) - OpenAI setup and usage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write tests for new features
- Update documentation as needed
- Follow the existing code style
- Test on both iOS and Android

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the [documentation](TECHNICAL_DOCUMENTATION.md)
- Review existing issues and discussions

## 🙏 Acknowledgments

- **Supabase** for the excellent backend-as-a-service platform
- **Expo** for the amazing React Native development experience
- **OpenAI** for the powerful AI capabilities
- **React Native Community** for the excellent libraries and tools

## 📊 Project Status

- ✅ **Authentication System** - Complete
- ✅ **Bear Reporting** - Complete
- ✅ **Location Services** - Complete
- ✅ **AI Assistant** - Complete
- ✅ **Offline Support** - Complete
- ✅ **Authority Dashboard** - Complete
- ✅ **Announcement System** - Complete
- ✅ **SMS Notifications** - Complete
- 🔄 **Advanced Analytics** - In Progress
- 📋 **Mobile App Store Deployment** - Planned

---

**Made with ❤️ for wildlife safety and conservation in Romania** 🇷🇴