import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
} from 'react-native';
import {
  Text,
  Button,
  Input,
  ButtonGroup,
  Header,
} from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { BearReportFormData, BEAR_BEHAVIORS } from '../types/report';
import { LocationCoordinates } from '../types/location';
import { useReportContext } from '../contexts/ReportContext';
import { useProfile } from '../contexts/ProfileContext';
import { LocationUtils } from '../utils/locationUtils';
import { NetworkUtils } from '../utils/networkUtils';
import { OfflineSMSReportSheet } from './OfflineSMSReportSheet';

interface BearReportFormProps {
  visible: boolean;
  onClose: () => void;
  coordinates: LocationCoordinates;
  address?: string | null;
}

export const BearReportForm: React.FC<BearReportFormProps> = ({
  visible,
  onClose,
  coordinates,
  address,
}) => {
  const [selectedBehaviorIndex, setSelectedBehaviorIndex] = useState<number | null>(null);
  const [customBehavior, setCustomBehavior] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showOfflineSMSSheet, setShowOfflineSMSSheet] = useState(false);
  
  const { createBearReport } = useReportContext();
  const { profile, userRole } = useProfile();

  const handleSubmit = async () => {
    if (!profile) {
      Alert.alert('Eroare', 'Profilul nu este disponibil. Te rugăm să-ți completezi profilul mai întâi.');
      return;
    }

    if (submitting) {
      console.log('Already submitting, ignoring duplicate request');
      return;
    }

    setSubmitting(true);

    try {
      // Verifică conexiunea la internet
      const hasInternet = await NetworkUtils.hasInternetConnection();
      
      if (!hasInternet) {
        // Nu există conexiune - deschide sheet-ul pentru SMS
        console.log('No internet connection detected, opening SMS sheet');
        setSubmitting(false);
        setShowOfflineSMSSheet(true);
        return;
      }
      
      console.log('Internet connection available, proceeding with online submission');

      let observedBehavior: string | undefined;
      
      if (selectedBehaviorIndex !== null) {
        if (selectedBehaviorIndex === BEAR_BEHAVIORS.length - 1) {
          // "Altul" - folosim comportamentul personalizat
          observedBehavior = customBehavior.trim() || undefined;
        } else {
          observedBehavior = BEAR_BEHAVIORS[selectedBehaviorIndex];
        }
      }

      const reportData: BearReportFormData = {
        observed_behavior: observedBehavior,
      };

      const result = await createBearReport(coordinates, reportData);

      if (result.success) {
        Alert.alert(
          'Raport trimis cu succes!',
          'Raportul tău de observare a ursului a fost înregistrat și va fi analizat de autoritățile competente.',
          [
            {
              text: 'OK',
              onPress: () => {
                resetForm();
                onClose();
              }
            }
          ]
        );
      } else {
        // Dacă trimiterea online eșuează, oferă opțiunea SMS
        Alert.alert(
          'Eroare la trimiterea online',
          'Nu s-a putut trimite raportul online. Vrei să încerci prin SMS?',
          [
            {
              text: 'Renunță',
              style: 'cancel'
            },
            {
              text: 'Trimite prin SMS',
              onPress: () => setShowOfflineSMSSheet(true)
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error submitting bear report:', error);
      // În caz de eroare neașteptată, oferă opțiunea SMS
      Alert.alert(
        'Eroare neașteptată',
        'A apărut o eroare la trimiterea raportului. Vrei să încerci prin SMS?',
        [
          {
            text: 'Renunță',
            style: 'cancel'
          },
          {
            text: 'Trimite prin SMS',
            onPress: () => setShowOfflineSMSSheet(true)
          }
        ]
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedBehaviorIndex(null);
    setCustomBehavior('');
    setShowOfflineSMSSheet(false);
  };

  const getCurrentReportData = (): BearReportFormData => {
    let observedBehavior: string | undefined;
    
    if (selectedBehaviorIndex !== null) {
      if (selectedBehaviorIndex === BEAR_BEHAVIORS.length - 1) {
        observedBehavior = customBehavior.trim() || undefined;
      } else {
        observedBehavior = BEAR_BEHAVIORS[selectedBehaviorIndex];
      }
    }

    return {
      observed_behavior: observedBehavior,
    };
  };

  const handleSMSSuccess = () => {
    // Folosește setTimeout pentru a evita conflictele de stare
    setTimeout(() => {
      resetForm();
      onClose();
    }, 200);
  };

  const handleClose = () => {
    if (submitting) return;
    
    if (selectedBehaviorIndex !== null || customBehavior.trim()) {
      Alert.alert(
        'Anulează raportul?',
        'Ai informații nesalvate. Sigur vrei să anulezi?',
        [
          { text: 'Nu', style: 'cancel' },
          { 
            text: 'Da, anulează', 
            style: 'destructive',
            onPress: () => {
              resetForm();
              onClose();
            }
          }
        ]
      );
    } else {
      onClose();
    }
  };

  const formatCoordinates = (coords: LocationCoordinates): string => {
    return LocationUtils.formatCoordinates(coords);
  };

  const getCurrentTime = (): string => {
    return new Date().toLocaleString('ro-RO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <Header
          centerComponent={{
            text: 'Raportează urs observat',
            style: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
          }}
          leftComponent={{
            icon: 'close',
            color: '#fff',
            onPress: handleClose,
            disabled: submitting
          }}
          backgroundColor="#CC6600"
        />

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Informații despre locație și timp */}
          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Informații raport</Text>
            
            <View style={styles.infoRow}>
              <Ionicons name="location" size={20} color="#FF3B30" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Locația:</Text>
                <Text style={styles.infoValue}>{formatCoordinates(coordinates)}</Text>
                {address && <Text style={styles.addressText}>{address}</Text>}
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="time" size={20} color="#FF3B30" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Timpul raportării:</Text>
                <Text style={styles.infoValue}>{getCurrentTime()}</Text>
              </View>
            </View>
          </View>

          {/* Informații despre utilizator */}
          {profile && (
            <View style={styles.infoCard}>
              <Text style={styles.sectionTitle}>Informațiile tale</Text>
              
              <View style={styles.infoRow}>
                <Ionicons name="person" size={20} color="#007AFF" />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Nume:</Text>
                  <Text style={styles.infoValue}>{profile.full_name}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="call" size={20} color="#007AFF" />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Telefon:</Text>
                  <Text style={styles.infoValue}>{profile.phone}</Text>
                </View>
              </View>

              {/* Hide blood group field for authority users */}
              {profile.blood_type && userRole !== 'authority' && (
                <View style={styles.infoRow}>
                  <Ionicons name="medical" size={20} color="#007AFF" />
                  <View style={styles.infoTextContainer}>
                    <Text style={styles.infoLabel}>Grupa sanguină:</Text>
                    <Text style={styles.infoValue}>{profile.blood_type}</Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Comportament observat */}
          <View style={styles.behaviorCard}>
            <Text style={styles.sectionTitle}>Comportament observat (opțional)</Text>
            <Text style={styles.sectionSubtitle}>
              Selectează comportamentul observat al ursului pentru a ajuta autoritățile să evalueze situația:
            </Text>

            <ButtonGroup
              buttons={BEAR_BEHAVIORS}
              selectedIndex={selectedBehaviorIndex}
              onPress={setSelectedBehaviorIndex}
              containerStyle={styles.behaviorButtonGroup}
              selectedButtonStyle={styles.selectedBehaviorButton}
              selectedTextStyle={styles.selectedBehaviorText}
              textStyle={styles.behaviorButtonText}
              vertical
            />

            {selectedBehaviorIndex === BEAR_BEHAVIORS.length - 1 && (
              <Input
                placeholder="Descrie comportamentul observat..."
                value={customBehavior}
                onChangeText={setCustomBehavior}
                multiline
                numberOfLines={3}
                containerStyle={styles.customBehaviorContainer}
                inputContainerStyle={styles.customBehaviorInput}
                maxLength={200}
              />
            )}
          </View>

          {/* Buton de trimitere */}
          <View style={styles.submitContainer}>
            <Button
              title="Trimite raportul"
              onPress={handleSubmit}
              loading={submitting}
              disabled={submitting}
              buttonStyle={styles.submitButton}
              titleStyle={styles.submitButtonText}
              icon={{
                name: 'send',
                type: 'material',
                size: 20,
                color: 'white',
              }}
            />
          </View>

          {/* Notă informativă */}
          <View style={styles.noteCard}>
            <View style={styles.noteHeader}>
              <Ionicons name="information-circle" size={24} color="#FF9500" />
              <Text style={styles.noteTitle}>Notă importantă</Text>
            </View>
            <Text style={styles.noteText}>
              Raportul tău va fi trimis autorităților competente pentru evaluare și acțiune. 
              Informațiile tale personale vor fi folosite doar în scopul gestionării acestei situații.
            </Text>
          </View>
        </ScrollView>
      </View>

      {/* Sheet pentru raportarea offline prin SMS */}
      {profile && (
        <OfflineSMSReportSheet
          visible={showOfflineSMSSheet}
          onClose={() => setShowOfflineSMSSheet(false)}
          coordinates={coordinates}
          reportData={getCurrentReportData()}
          userInfo={{
            full_name: profile.full_name,
            phone: profile.phone,
            blood_type: profile.blood_type,
          }}
          onSuccess={handleSMSSuccess}
        />
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  infoCard: {
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  behaviorCard: {
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noteCard: {
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: '#FFF9E6',
    borderColor: '#FF9500',
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: '#666',
  },
  addressText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 2,
  },
  behaviorButtonGroup: {
    borderRadius: 8,
    marginBottom: 15,
  },
  selectedBehaviorButton: {
    backgroundColor: '#CC6600',
  },
  selectedBehaviorText: {
    color: 'white',
    fontWeight: '600',
  },
  behaviorButtonText: {
    fontSize: 14,
    color: '#333',
  },
  customBehaviorContainer: {
    marginTop: 10,
  },
  customBehaviorInput: {
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  submitContainer: {
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#CC6600',
    borderRadius: 12,
    paddingVertical: 15,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9500',
    marginLeft: 8,
  },
  noteText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});