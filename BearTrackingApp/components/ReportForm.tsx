import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import NetInfo from '@react-native-community/netinfo';
import { supabase } from '../lib/supabase';
import { openDB, insertQueuedReport, ReportPayload } from '../lib/sqlite';
import { useProfile } from '../contexts/ProfileContext';

interface ProfilePII {
  full_name: string;
  phone: string;
  blood_type?: string;
}

interface ReportFormProps {
  prefillBehavior?: string;
  profilePII?: ProfilePII;
  onReportSubmitted?: () => void;
}

const BEHAVIOR_OPTIONS = [
  { key: 'calm', label: '🟢 Calm', color: '#34C759' },
  { key: 'în căutare de hrană', label: '🟡 În căutare de hrană', color: '#FF9500' },
  { key: 'cu pui', label: '🔴 Cu pui', color: '#FF3B30' },
  { key: 'agresiv', label: '🚨 Agresiv', color: '#FF0000' },
];

export async function submitReport(observed_behavior: string, notes?: string, userRole?: string): Promise<void> {
  // Initialize SQLite database
  await openDB();
  
  // Get current location
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Permisiunea de locație este necesară pentru a trimite raportul');
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  // Check network connectivity
  const netInfo = await NetInfo.fetch();
  const isOnline = netInfo.isConnected && netInfo.isInternetReachable;

  // Prepare behavior text
  const finalBehavior = notes ? `${observed_behavior} (${notes})` : observed_behavior;
  const reportTime = new Date().toISOString();

  if (isOnline) {
    // Online flow - insert to Supabase
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('Nu ești autentificat. Te rugăm să te loghezi din nou.');
    }

    // Get profile data for required fields (current schema requires PII)
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, phone, blood_type')
      .eq('id', user.id)
      .single();

    if (!profile) {
      throw new Error('Profilul nu a fost găsit. Te rugăm să-ți completezi profilul mai întâi.');
    }

    // Prepare report data, excluding blood_type for authority users
    const reportData: any = {
      user_id: user.id,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      user_name: profile.full_name,
      phone_number: profile.phone,
      observed_behavior: finalBehavior,
      report_time: reportTime,
      source: 'app'
    };

    // Only include blood_type for non-authority users
    if (userRole !== 'authority') {
      reportData.blood_type = profile.blood_type;
    }

    const { error } = await supabase
      .from('bear_reports')
      .insert(reportData);

    if (error) {
      throw new Error(`Eroare la trimiterea raportului: ${error.message}`);
    }
  } else {
    // Offline flow - SMS + queue
    const payload: ReportPayload = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      observed_behavior: finalBehavior,
      report_time: reportTime,
      source: 'sms_offline'
    };

    // Save to local queue
    await insertQueuedReport(payload);

    // Get profile PII for SMS
    let profilePII: ProfilePII | null = null;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, phone, blood_type')
          .eq('id', user.id)
          .single();
        
        if (profile) {
          profilePII = profile;
        }
      }
    } catch (error) {
      console.warn('Could not fetch profile for SMS:', error);
    }

    // Send SMS if supported and profile available
    if (profilePII && await SMS.isAvailableAsync()) {
      const emergencyNumber = process.env.EXPO_PUBLIC_SMS_EMERGENCY_NUMBER || '';
      if (emergencyNumber) {
        const localTime = new Date().toLocaleString('ro-RO', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

        // Prepare SMS message, excluding blood group for authority users
        let smsMessage = `ALERTĂ URS\nCoord: ${location.coords.latitude}, ${location.coords.longitude}\nComportament: ${finalBehavior}\nNume: ${profilePII.full_name}`;
        
        // Only include blood group for non-authority users
        if (userRole !== 'authority') {
          const bloodTypeText = profilePII.blood_type ? profilePII.blood_type : '0+';
          smsMessage += ` | Grupă: ${bloodTypeText}`;
        }
        
        smsMessage += `\nTelefon: ${profilePII.phone}\nOra: ${localTime}`;

        try {
          await SMS.sendSMSAsync([emergencyNumber], smsMessage);
        } catch (smsError) {
          console.warn('SMS sending failed:', smsError);
          // Continue with local queue save even if SMS fails
        }
      }
    }
  }
}

const ReportForm: React.FC<ReportFormProps> = ({ 
  prefillBehavior, 
  profilePII, 
  onReportSubmitted 
}) => {
  const [selectedBehavior, setSelectedBehavior] = useState<string>(prefillBehavior || '');
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const { userRole } = useProfile();

  useEffect(() => {
    // Monitor network connectivity
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(Boolean(state.isConnected && state.isInternetReachable));
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async () => {
    if (!selectedBehavior.trim()) {
      Alert.alert('Eroare', 'Te rugăm să selectezi comportamentul observat.');
      return;
    }

    setLoading(true);

    try {
      await submitReport(selectedBehavior, notes.trim() || undefined, userRole);
      
      // Check if we're online to show appropriate success message
      const netInfo = await NetInfo.fetch();
      const currentlyOnline = netInfo.isConnected && netInfo.isInternetReachable;
      
      if (currentlyOnline) {
        Alert.alert('Succes', 'Raportul a fost trimis cu succes!');
      } else {
        Alert.alert(
          'Salvat local', 
          'Raportul a fost salvat local și va fi sincronizat când vei avea conexiune la internet. SMS-ul a fost trimis către serviciile de urgență.'
        );
      }
      
      // Reset form
      setSelectedBehavior(prefillBehavior || '');
      setNotes('');
      
      // Notify parent component
      onReportSubmitted?.();
    } catch (error) {
      Alert.alert('Eroare', error instanceof Error ? error.message : 'A apărut o eroare neașteptată');
    } finally {
      setLoading(false);
    }
  };

  const getBehaviorOption = (behaviorKey: string) => {
    return BEHAVIOR_OPTIONS.find(option => option.key === behaviorKey) || BEHAVIOR_OPTIONS[0];
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>🐻 Raportează observarea ursului</Text>
        <View style={[styles.statusIndicator, isOnline ? styles.online : styles.offline]}>
          <Text style={styles.statusText}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </Text>
        </View>
      </View>
      
      <Text style={styles.label}>Comportament observat *</Text>
      <View style={styles.behaviorContainer}>
        {BEHAVIOR_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.behaviorButton,
              selectedBehavior === option.key && [
                styles.selectedBehaviorButton,
                { backgroundColor: option.color }
              ]
            ]}
            onPress={() => setSelectedBehavior(option.key)}
            disabled={loading}
          >
            <Text style={[
              styles.behaviorButtonText,
              selectedBehavior === option.key && styles.selectedBehaviorButtonText
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Observații (opțional)</Text>
      <TextInput
        style={styles.notesInput}
        value={notes}
        onChangeText={setNotes}
        placeholder="Detalii suplimentare despre comportamentul observat..."
        multiline
        numberOfLines={3}
        maxLength={200}
        editable={!loading}
      />
      <Text style={styles.characterCount}>{notes.length}/200</Text>

      <TouchableOpacity
        style={[
          styles.submitButton,
          loading && styles.disabledButton,
          !selectedBehavior.trim() && styles.disabledButton
        ]}
        onPress={handleSubmit}
        disabled={loading || !selectedBehavior.trim()}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#fff" />
            <Text style={styles.loadingText}>Se trimite...</Text>
          </View>
        ) : (
          <Text style={styles.submitButtonText}>
            {isOnline ? '📤 Trimite raport' : '📱 Trimite SMS + Salvează local'}
          </Text>
        )}
      </TouchableOpacity>

      {!isOnline && (
        <View style={styles.offlineNotice}>
          <Text style={styles.offlineNoticeText}>
            ⚠️ Fără conexiune internet. Raportul va fi trimis prin SMS și salvat local pentru sincronizare ulterioară.
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginLeft: 10,
  },
  online: {
    backgroundColor: '#E8F5E8',
  },
  offline: {
    backgroundColor: '#FFE8E8',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  behaviorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
    gap: 10,
  },
  behaviorButton: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
    minWidth: 120,
    alignItems: 'center',
  },
  selectedBehaviorButton: {
    borderColor: 'transparent',
  },
  behaviorButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  selectedBehaviorButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 5,
    minHeight: 80,
    backgroundColor: '#fafafa',
  },
  characterCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  offlineNotice: {
    backgroundColor: '#FFF3CD',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  offlineNoticeText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
});

export default ReportForm;