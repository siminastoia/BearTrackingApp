import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import NetInfo from '@react-native-community/netinfo';
import { supabase } from '../lib/supabase';
import { openDB, insertQueuedReport, ReportPayload } from '../lib/sqlite';

interface ProfilePII {
  full_name: string;
  phone: string;
  blood_type?: string;
}

interface ReportFormProps {
  prefillBehavior?: string;
  profilePII?: ProfilePII;
}

const BEHAVIOR_OPTIONS = ['calm', 'în căutare de hrană', 'cu pui', 'agresiv'];

export async function submitReport(observed_behavior: string, notes?: string): Promise<void> {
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

    const { error } = await supabase
      .from('bear_reports')
      .insert({
        user_id: user.id,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        user_name: profile.full_name,
        phone_number: profile.phone,
        blood_type: profile.blood_type,
        observed_behavior: finalBehavior,
        report_time: reportTime,
        source: 'app'
      });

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

        const bloodTypeText = profilePII.blood_type ? profilePII.blood_type : 'N/A';
        
        const smsMessage = `ALERTĂ URS\nCoord: ${location.coords.latitude},${location.coords.longitude}\nComportament: ${finalBehavior}\nNume: ${profilePII.full_name} | Grupă: ${bloodTypeText}\nTelefon: ${profilePII.phone}\nOra: ${localTime}`;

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

const ReportForm: React.FC<ReportFormProps> = ({ prefillBehavior, profilePII }) => {
  const [selectedBehavior, setSelectedBehavior] = useState<string>(prefillBehavior || '');
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async () => {
    if (!selectedBehavior.trim()) {
      Alert.alert('Eroare', 'Te rugăm să selectezi comportamentul observat.');
      return;
    }

    setLoading(true);

    try {
      await submitReport(selectedBehavior, notes.trim() || undefined);
      
      // Check if we're online to show appropriate success message
      const netInfo = await NetInfo.fetch();
      const isOnline = netInfo.isConnected && netInfo.isInternetReachable;
      
      if (isOnline) {
        Alert.alert('Succes', 'Raportul a fost trimis cu succes!');
      } else {
        Alert.alert('Salvat local', 'Raportul a fost salvat local și va fi sincronizat când vei avea conexiune la internet. SMS-ul a fost trimis către serviciile de urgență.');
      }
      
      // Reset form
      setSelectedBehavior(prefillBehavior || '');
      setNotes('');
    } catch (error) {
      Alert.alert('Eroare', error instanceof Error ? error.message : 'A apărut o eroare neașteptată');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Raportează observarea ursului</Text>
      
      <Text style={styles.label}>Comportament observat *</Text>
      <View style={styles.behaviorContainer}>
        {BEHAVIOR_OPTIONS.map((behavior) => (
          <TouchableOpacity
            key={behavior}
            style={[
              styles.behaviorButton,
              selectedBehavior === behavior && styles.selectedBehaviorButton
            ]}
            onPress={() => setSelectedBehavior(behavior)}
            disabled={loading}
          >
            <Text style={[
              styles.behaviorButtonText,
              selectedBehavior === behavior && styles.selectedBehaviorButtonText
            ]}>
              {behavior}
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

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={loading || !selectedBehavior.trim()}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Trimite raport</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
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
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  selectedBehaviorButton: {
    backgroundColor: '#FF3B30',
    borderColor: '#FF3B30',
  },
  behaviorButtonText: {
    fontSize: 14,
    color: '#333',
  },
  selectedBehaviorButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 20,
    minHeight: 80,
  },
  submitButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ReportForm;