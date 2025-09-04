import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
  Switch,
} from 'react-native';
import {
  Text,
  Button,
  Input,
  ButtonGroup,
  Header,
  Card,
} from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { BearReportFormData, BEAR_BEHAVIORS } from '../types/report';
import { LocationCoordinates } from '../types/location';
import { useProfile } from '../contexts/ProfileContext';
import { useAuth } from '../contexts/AuthContext';
import { LocationUtils } from '../utils/locationUtils';
import { HybridReportService, ReportMode } from '../services/hybridReportService';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

interface EnhancedBearReportFormProps {
  visible: boolean;
  onClose: () => void;
  coordinates: LocationCoordinates;
  address?: string | null;
}

export const EnhancedBearReportForm: React.FC<EnhancedBearReportFormProps> = ({
  visible,
  onClose,
  coordinates,
  address,
}) => {
  const [selectedBehaviorIndex, setSelectedBehaviorIndex] = useState<number | null>(null);
  const [customBehavior, setCustomBehavior] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportMode, setReportMode] = useState<ReportMode>('auto');
  const [availability, setAvailability] = useState({
    online: false,
    offline: false,
    recommendedMode: 'auto' as ReportMode
  });
  const [forceOffline, setForceOffline] = useState(false);
  
  const { profile } = useProfile();
  const { user } = useAuth();
  const { isOnline, isLoading: networkLoading } = useNetworkStatus();

  // Verifică disponibilitatea modurilor la deschiderea formularului
  useEffect(() => {
    if (visible) {
      checkAvailability();
    }
  }, [visible]);

  const checkAvailability = useCallback(async () => {
    try {
      const result = await HybridReportService.checkAvailability();
      setAvailability(result);
      setReportMode(result.recommendedMode);
    } catch (error) {
      console.error('Error checking availability:', error);
    }
  }, []);

  const handleSubmit = async () => {
    if (!profile || !user) {
      Alert.alert('Eroare', 'Profilul nu este disponibil. Te rugăm să-ți completezi profilul mai întâi.');
      return;
    }

    setSubmitting(true);

    try {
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

      const userInfo = {
        full_name: profile.full_name,
        phone: profile.phone,
        blood_type: profile.blood_type,
      };

      // Determină modul final de trimitere
      const finalMode = forceOffline ? 'offline' : reportMode;

      const result = await HybridReportService.submitBearReport(
        user.id,
        coordinates,
        userInfo,
        reportData,
        finalMode
      );

      if (result.success) {
        const modeText = result.mode === 'online' ? 'online' : 'prin SMS';
        Alert.alert(
          'Raport trimis cu succes!',
          result.message || `Raportul tău a fost trimis ${modeText} și va fi procesat de autoritățile competente.`,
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
        // Oferă opțiuni alternative în caz de eșec
        const buttons = [
          { text: 'Anulează', style: 'cancel' as const }
        ];

        if (result.mode === 'online' && availability.offline) {
          buttons.unshift({
            text: 'Încearcă SMS',
            onPress: () => handleFallbackToSMS()
          });
        }

        Alert.alert(
          'Eroare la trimiterea raportului',
          result.error || 'Nu s-a putut trimite raportul.',
          buttons
        );
      }
    } catch (error) {
      console.error('Error submitting bear report:', error);
      Alert.alert('Eroare', 'A apărut o eroare neașteptată. Te rugăm să încerci din nou.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFallbackToSMS = async () => {
    if (!profile || !user) return;

    setSubmitting(true);
    try {
      let observedBehavior: string | undefined;
      
      if (selectedBehaviorIndex !== null) {
        if (selectedBehaviorIndex === BEAR_BEHAVIORS.length - 1) {
          observedBehavior = customBehavior.trim() || undefined;
        } else {
          observedBehavior = BEAR_BEHAVIORS[selectedBehaviorIndex];
        }
      }

      const reportData: BearReportFormData = {
        observed_behavior: observedBehavior,
      };

      const userInfo = {
        full_name: profile.full_name,
        phone: profile.phone,
        blood_type: profile.blood_type,
      };

      const result = await HybridReportService.submitBearReport(
        user.id,
        coordinates,
        userInfo,
        reportData,
        'offline'
      );

      if (result.success) {
        Alert.alert(
          'Raport trimis prin SMS!',
          result.message || 'Raportul a fost trimis prin SMS la autoritățile competente.',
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
        Alert.alert('Eroare SMS', result.error || 'Nu s-a putut trimite SMS-ul.');
      }
    } catch (error) {
      console.error('Error sending SMS fallback:', error);
      Alert.alert('Eroare', 'Eroare la trimiterea prin SMS.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmergencyAlert = async () => {
    if (!profile) {
      Alert.alert('Eroare', 'Profilul nu este disponibil.');
      return;
    }

    Alert.alert(
      'Alertă de urgență',
      'Vrei să trimiți o alertă de urgență simplificată prin SMS? Aceasta va fi trimisă imediat.',
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Trimite urgent',
          style: 'destructive',
          onPress: async () => {
            setSubmitting(true);
            try {
              const result = await HybridReportService.sendEmergencyAlert(
                coordinates,
                {
                  full_name: profile.full_name,
                  phone: profile.phone,
                }
              );

              if (result.success) {
                Alert.alert(
                  'Alertă trimisă!',
                  result.message || 'Alerta de urgență a fost trimisă.',
                  [{ text: 'OK', onPress: onClose }]
                );
              } else {
                Alert.alert('Eroare', result.error || 'Nu s-a putut trimite alerta.');
              }
            } catch (error) {
              console.error('Error sending emergency alert:', error);
              Alert.alert('Eroare', 'Eroare la trimiterea alertei de urgență.');
            } finally {
              setSubmitting(false);
            }
          }
        }
      ]
    );
  };

  const resetForm = () => {
    setSelectedBehaviorIndex(null);
    setCustomBehavior('');
    setForceOffline(false);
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

  const getStatusColor = (isAvailable: boolean) => {
    return isAvailable ? '#30D158' : '#FF3B30';
  };

  const getStatusIcon = (isAvailable: boolean) => {
    return isAvailable ? 'checkmark-circle' : 'close-circle';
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
          {/* Status conectivitate și opțiuni de trimitere */}
          <Card containerStyle={styles.statusCard}>
            <Text style={styles.sectionTitle}>Stare conectivitate</Text>
            
            <View style={styles.statusRow}>
              <Ionicons 
                name={getStatusIcon(isOnline)} 
                size={20} 
                color={getStatusColor(isOnline)} 
              />
              <Text style={styles.statusText}>
                Internet: {networkLoading ? 'Verificare...' : (isOnline ? 'Disponibil' : 'Indisponibil')}
              </Text>
            </View>

            <View style={styles.statusRow}>
              <Ionicons 
                name={getStatusIcon(availability.offline)} 
                size={20} 
                color={getStatusColor(availability.offline)} 
              />
              <Text style={styles.statusText}>
                SMS: {availability.offline ? 'Disponibil' : 'Indisponibil'}
              </Text>
            </View>

            {/* Opțiuni mod de trimitere */}
            <View style={styles.modeSection}>
              <Text style={styles.modeTitle}>Mod de trimitere:</Text>
              
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Forțează SMS (offline)</Text>
                <Switch
                  value={forceOffline}
                  onValueChange={setForceOffline}
                  disabled={!availability.offline || submitting}
                  trackColor={{ false: '#ccc', true: '#FF9500' }}
                  thumbColor={forceOffline ? '#fff' : '#f4f3f4'}
                />
              </View>

              <Text style={styles.modeDescription}>
                {forceOffline 
                  ? `Raportul va fi trimis prin SMS la ${availability.offline ? '0750413032' : 'numărul nu este disponibil'}`
                  : isOnline 
                    ? 'Raportul va fi trimis online cu fallback automat la SMS dacă eșuează'
                    : availability.offline
                      ? 'Raportul va fi trimis prin SMS (nu există internet)'
                      : 'Niciun mod de trimitere disponibil'
                }
              </Text>
            </View>
          </Card>

          {/* Informații despre locație și timp */}
          <Card containerStyle={styles.infoCard}>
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
          </Card>

          {/* Informații despre utilizator */}
          {profile && (
            <Card containerStyle={styles.infoCard}>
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

              {profile.blood_type && (
                <View style={styles.infoRow}>
                  <Ionicons name="medical" size={20} color="#007AFF" />
                  <View style={styles.infoTextContainer}>
                    <Text style={styles.infoLabel}>Grupa sanguină:</Text>
                    <Text style={styles.infoValue}>{profile.blood_type}</Text>
                  </View>
                </View>
              )}
            </Card>
          )}

          {/* Comportament observat */}
          <Card containerStyle={styles.behaviorCard}>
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
              disabled={submitting}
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
                disabled={submitting}
              />
            )}
          </Card>

          {/* Butoane de acțiune */}
          <View style={styles.actionContainer}>
            {/* Buton principal de trimitere */}
            <Button
              title={forceOffline ? "Trimite prin SMS" : "Trimite raportul"}
              onPress={handleSubmit}
              loading={submitting}
              disabled={submitting || (!availability.online && !availability.offline)}
              buttonStyle={[
                styles.submitButton,
                forceOffline && styles.smsButton
              ]}
              titleStyle={styles.submitButtonText}
              icon={{
                name: forceOffline ? 'message' : 'send',
                type: 'material',
                size: 20,
                color: 'white',
              }}
            />

            {/* Buton de urgență */}
            {availability.offline && (
              <Button
                title="🚨 Alertă urgență SMS"
                onPress={handleEmergencyAlert}
                disabled={submitting}
                buttonStyle={styles.emergencyButton}
                titleStyle={styles.emergencyButtonText}
              />
            )}
          </View>

          {/* Notă informativă */}
          <Card containerStyle={styles.noteCard}>
            <View style={styles.noteHeader}>
              <Ionicons name="information-circle" size={24} color="#FF9500" />
              <Text style={styles.noteTitle}>Notă importantă</Text>
            </View>
            <Text style={styles.noteText}>
              {forceOffline || !isOnline
                ? `Raportul va fi trimis prin SMS la numărul de urgență 0750413032. Autoritățile vor fi notificate și vor lua măsurile necesare.`
                : `Raportul va fi trimis online autorităților competente. În caz de probleme de conectivitate, va fi trimis automat prin SMS.`
              }
            </Text>
            <Text style={styles.noteText}>
              Informațiile tale personale vor fi folosite doar în scopul gestionării acestei situații.
            </Text>
          </Card>
        </ScrollView>
      </View>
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
  statusCard: {
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 10,
  },
  modeSection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  modeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  switchLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  modeDescription: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 16,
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
  actionContainer: {
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#CC6600',
    borderRadius: 12,
    paddingVertical: 15,
    marginBottom: 10,
  },
  smsButton: {
    backgroundColor: '#FF9500',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  emergencyButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#FF1744',
  },
  emergencyButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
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
    marginBottom: 8,
  },
});