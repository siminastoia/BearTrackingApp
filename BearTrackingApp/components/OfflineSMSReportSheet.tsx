import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import {
  Text,
  Button,
  Header,
} from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { LocationCoordinates } from '../types/location';
import { BearReportFormData } from '../types/report';
import { SMSServiceFallback } from '../services/smsServiceFallback';
import { NetworkUtils } from '../utils/networkUtils';

const { height: screenHeight } = Dimensions.get('window');

interface OfflineSMSReportSheetProps {
  visible: boolean;
  onClose: () => void;
  coordinates: LocationCoordinates;
  reportData: BearReportFormData;
  userInfo: {
    full_name: string;
    phone: string;
    blood_type?: string;
  };
  onSuccess?: () => void;
}

export const OfflineSMSReportSheet: React.FC<OfflineSMSReportSheetProps> = ({
  visible,
  onClose,
  coordinates,
  reportData,
  userInfo,
  onSuccess,
}) => {
  const [smsPreview, setSmsPreview] = useState<string>('');
  const [sending, setSending] = useState(false);
  const [smsAvailable, setSmsAvailable] = useState(false);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    if (visible) {
      checkAvailability();
      generatePreview();
    } else {
      // Resetează stările când sheet-ul se închide
      setSending(false);
      setSmsAvailable(false);
      setIsOnline(false);
      setSmsPreview('');
    }
  }, [visible, coordinates, reportData, userInfo]);

  // Cleanup effect pentru a preveni memory leaks
  useEffect(() => {
    return () => {
      setSending(false);
      setSmsAvailable(false);
      setIsOnline(false);
      setSmsPreview('');
    };
  }, []);

  const checkAvailability = async () => {
    try {
      const [smsCheck, onlineCheck] = await Promise.all([
        SMSServiceFallback.isSMSAvailable(),
        NetworkUtils.hasInternetConnection()
      ]);
      
      setSmsAvailable(smsCheck);
      setIsOnline(onlineCheck);
      
      // Dacă se detectează conexiune la internet, închide sheet-ul automat după 3 secunde
      if (onlineCheck && visible) {
        setTimeout(() => {
          Alert.alert(
            'Conexiune detectată',
            'S-a detectat conexiune la internet. Te rugăm să încerci să trimiți raportul online.',
            [
              {
                text: 'OK',
                onPress: onClose
              }
            ]
          );
        }, 1500);
      }
    } catch (error) {
      console.error('Error checking availability:', error);
      setSmsAvailable(false);
      setIsOnline(false);
    }
  };

  const generatePreview = () => {
    try {
      const preview = SMSServiceFallback.generateSMSPreview(
        coordinates,
        reportData,
        userInfo
      );
      setSmsPreview(preview);
    } catch (error) {
      console.error('Error generating SMS preview:', error);
      setSmsPreview('Eroare la generarea preview-ului mesajului');
    }
  };

  const handleSendSMS = async () => {
    if (!smsAvailable) {
      Alert.alert(
        'SMS indisponibil',
        'SMS-ul nu este disponibil pe acest dispozitiv. Te rugăm să încerci să te conectezi la internet.'
      );
      return;
    }

    if (sending) {
      console.log('SMS already being sent, ignoring duplicate request');
      return;
    }

    setSending(true);

    try {
      const result = await SMSServiceFallback.sendBearReportSMS(
        coordinates,
        reportData,
        userInfo
      );

      // Resetează starea înainte de a afișa alert-ul
      setSending(false);

      if (result.success) {
        Alert.alert(
          'SMS trimis cu succes!',
          `Raportul a fost trimis prin SMS la numărul ${SMSServiceFallback.getEmergencyPhoneNumber()}. Autoritățile vor fi notificate.`,
          [
            {
              text: 'OK',
              onPress: () => {
                // Folosește setTimeout pentru a evita conflictele de stare
                setTimeout(() => {
                  onSuccess?.();
                  onClose();
                }, 100);
              }
            }
          ]
        );
      } else {
        Alert.alert(
          'Eroare SMS',
          result.error || 'Nu s-a putut trimite SMS-ul. Te rugăm să încerci din nou.',
          [
            {
              text: 'OK',
              onPress: () => {
                // Resetează starea în caz de eroare
                setSending(false);
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error sending SMS:', error);
      setSending(false);
      Alert.alert(
        'Eroare',
        'A apărut o eroare neașteptată la trimiterea SMS-ului.',
        [
          {
            text: 'OK',
            onPress: () => {
              setSending(false);
            }
          }
        ]
      );
    }
  };

  const handleClose = () => {
    if (sending) {
      console.log('Cannot close while sending SMS');
      return;
    }
    
    // Resetează toate stările locale
    setSending(false);
    setSmsAvailable(false);
    setIsOnline(false);
    setSmsPreview('');
    
    onClose();
  };

  const emergencyNumber = SMSServiceFallback.getEmergencyPhoneNumber();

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
            text: 'Raportare offline prin SMS',
            style: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
          }}
          leftComponent={{
            icon: 'close',
            color: '#fff',
            onPress: handleClose,
            disabled: sending
          }}
          backgroundColor="#FF9500"
        />

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Status conexiune */}
          {isOnline && (
            <View style={styles.warningCard}>
              <View style={styles.warningHeader}>
                <Ionicons name="wifi" size={24} color="#34C759" />
                <Text style={styles.warningTitle}>Conexiune detectată</Text>
              </View>
              <Text style={styles.warningText}>
                Se pare că acum ai conexiune la internet. Poți încerca să trimiți raportul online înainte de a folosi SMS-ul.
              </Text>
            </View>
          )}

          {/* Informații despre SMS */}
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="information-circle" size={24} color="#FF9500" />
              <Text style={styles.infoTitle}>Raportare offline prin SMS</Text>
            </View>
            <Text style={styles.infoText}>
              Nu ai conexiune la internet. Poți trimite raportul printr-un SMS către{' '}
              <Text style={styles.phoneNumber}>{emergencyNumber}</Text>.
            </Text>
            <Text style={styles.infoSubtext}>
              SMS-ul va conține toate informațiile necesare pentru ca autoritățile să poată răspunde rapid.
            </Text>
          </View>

          {/* Preview mesaj SMS */}
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>Preview mesaj SMS:</Text>
            <View style={styles.previewContainer}>
              <ScrollView 
                style={styles.previewScrollView}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
              >
                <Text style={styles.previewText}>{smsPreview}</Text>
              </ScrollView>
            </View>
            <Text style={styles.previewNote}>
              * Mesajul va fi trimis către {emergencyNumber}
            </Text>
          </View>

          {/* Status SMS */}
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Ionicons 
                name={smsAvailable ? "checkmark-circle" : "close-circle"} 
                size={20} 
                color={smsAvailable ? "#34C759" : "#FF3B30"} 
              />
              <Text style={[
                styles.statusText,
                { color: smsAvailable ? "#34C759" : "#FF3B30" }
              ]}>
                SMS {smsAvailable ? 'disponibil' : 'indisponibil'}
              </Text>
            </View>
            {!smsAvailable && (
              <Text style={styles.statusSubtext}>
                SMS-ul nu este disponibil pe acest dispozitiv. Verifică setările sau încearcă să te conectezi la internet.
              </Text>
            )}
          </View>

          {/* Butoane de acțiune */}
          <View style={styles.actionContainer}>
            <Button
              title="Deschide SMS"
              onPress={handleSendSMS}
              loading={sending}
              disabled={sending || !smsAvailable}
              buttonStyle={[
                styles.smsButton,
                (!smsAvailable) && styles.disabledButton
              ]}
              titleStyle={styles.smsButtonText}
              icon={{
                name: 'message',
                type: 'material',
                size: 20,
                color: 'white',
              }}
            />

            <Button
              title="Renunță"
              onPress={handleClose}
              disabled={sending}
              buttonStyle={styles.cancelButton}
              titleStyle={styles.cancelButtonText}
              type="outline"
            />
          </View>

          {/* Notă finală */}
          <View style={styles.finalNoteCard}>
            <Text style={styles.finalNoteText}>
              După trimiterea SMS-ului, autoritățile vor fi notificate automat. 
              Păstrează telefonul deschis pentru a putea fi contactat.
            </Text>
          </View>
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
  warningCard: {
    backgroundColor: '#E8F5E8',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#34C759',
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1B5E20',
    marginLeft: 8,
  },
  warningText: {
    fontSize: 14,
    color: '#2E7D32',
    lineHeight: 20,
  },
  infoCard: {
    backgroundColor: '#FFF9E6',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#B8860B',
    marginLeft: 8,
  },
  infoText: {
    fontSize: 16,
    color: '#8B4513',
    lineHeight: 22,
    marginBottom: 8,
  },
  infoSubtext: {
    fontSize: 14,
    color: '#A0522D',
    lineHeight: 20,
  },
  phoneNumber: {
    fontWeight: 'bold',
    color: '#FF9500',
  },
  previewCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  previewContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    padding: 12,
    maxHeight: Math.min(screenHeight * 0.3, 200),
    marginBottom: 8,
  },
  previewScrollView: {
    flex: 1,
  },
  previewText: {
    fontSize: 13,
    color: '#333',
    lineHeight: 18,
    fontFamily: 'monospace',
  },
  previewNote: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  statusCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  statusSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    lineHeight: 16,
  },
  actionContainer: {
    marginBottom: 20,
  },
  smsButton: {
    backgroundColor: '#FF9500',
    borderRadius: 12,
    paddingVertical: 15,
    marginBottom: 12,
  },
  smsButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  cancelButton: {
    borderColor: '#666',
    borderRadius: 12,
    paddingVertical: 15,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  finalNoteCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  finalNoteText: {
    fontSize: 14,
    color: '#1565C0',
    lineHeight: 20,
  },
});