import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { ThemeProvider } from 'react-native-elements';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProfileProvider, useProfile } from './contexts/ProfileContext';
import { LocationProvider } from './contexts/LocationContext';
import { ReportProvider } from './contexts/ReportContext';
import { AuthScreen } from './screens/AuthScreen';
import { MainScreen } from './screens/MainScreen';
import { ProfileSetupScreen } from './screens/ProfileSetupScreen';

const AppContent: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { hasProfile, loading: profileLoading } = useProfile();

  if (authLoading || (user && profileLoading)) {
    return (
      <View style={styles.loadingContainer}>
        {/* Loading screen - you can add a spinner here */}
      </View>
    );
  }

  // Dacă utilizatorul nu este autentificat, afișează ecranul de autentificare
  if (!user) {
    return (
      <View style={styles.container}>
        <AuthScreen />
        <StatusBar style="auto" />
      </View>
    );
  }

  // Dacă utilizatorul este autentificat dar nu are profil, afișează ecranul de setup profil
  if (!hasProfile) {
    return (
      <View style={styles.container}>
        <ProfileSetupScreen />
        <StatusBar style="auto" />
      </View>
    );
  }

  // Dacă utilizatorul este autentificat și are profil, afișează ecranul principal
  return (
    <View style={styles.container}>
      <MainScreen />
      <StatusBar style="auto" />
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <ProfileProvider>
            <LocationProvider>
              <ReportProvider>
                <AppContent />
              </ReportProvider>
            </LocationProvider>
          </ProfileProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
