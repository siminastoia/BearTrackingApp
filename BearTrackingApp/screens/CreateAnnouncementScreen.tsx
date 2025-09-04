import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Header,
  Text,
  Button,
  Input,
  Card,
} from 'react-native-elements';
import { Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnnouncementService } from '../services/announcementService';
import { CreateAnnouncementData } from '../types/announcement';

interface CreateAnnouncementScreenProps {
  onBack: () => void;
  onAnnouncementCreated?: () => void;
}

export const CreateAnnouncementScreen: React.FC<CreateAnnouncementScreenProps> = ({
  onBack,
  onAnnouncementCreated
}) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    // Validare
    if (!title.trim()) {
      Alert.alert('Eroare', 'Titlul este obligatoriu.');
      return;
    }

    if (title.trim().length > 180) {
      Alert.alert('Eroare', 'Titlul nu poate avea mai mult de 180 de caractere.');
      return;
    }

    if (!body.trim()) {
      Alert.alert('Eroare', 'Conținutul este obligatoriu.');
      return;
    }

    setSubmitting(true);

    try {
      const announcementData: CreateAnnouncementData = {
        title: title.trim(),
        body: body.trim(),
        pinned
      };

      await AnnouncementService.createAnnouncement(announcementData);

      Alert.alert(
        'Succes!',
        'Anunțul a fost creat cu succes.',
        [
          {
            text: 'OK',
            onPress: () => {
              onAnnouncementCreated?.();
              onBack();
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error creating announcement:', error);
      Alert.alert(
        'Eroare',
        'Nu s-a putut crea anunțul. Te rugăm să încerci din nou.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (title.trim() || body.trim()) {
      Alert.alert(
        'Anulează crearea?',
        'Ai informații nesalvate. Sigur vrei să anulezi?',
        [
          { text: 'Nu', style: 'cancel' },
          { 
            text: 'Da, anulează', 
            style: 'destructive',
            onPress: onBack
          }
        ]
      );
    } else {
      onBack();
    }
  };

  const remainingChars = 180 - title.length;

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        centerComponent={{
          text: 'Creează anunț',
          style: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
        }}
        leftComponent={{
          icon: 'arrow-back',
          color: '#fff',
          onPress: handleBack,
          disabled: submitting
        }}
        backgroundColor="#666600"
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card containerStyle={styles.formCard}>
          <Text style={styles.sectionTitle}>Informații anunț</Text>
          
          {/* Titlu */}
          <View style={styles.inputContainer}>
            <Input
              label="Titlu *"
              placeholder="Introdu titlul anunțului..."
              value={title}
              onChangeText={setTitle}
              maxLength={180}
              disabled={submitting}
              leftIcon={
                <Ionicons 
                  name="document-text-outline" 
                  size={20} 
                  color="#666" 
                  style={{ marginRight: 10 }}
                />
              }
              inputStyle={styles.inputText}
              labelStyle={styles.inputLabel}
              containerStyle={styles.inputWrapper}
            />
            <Text style={[
              styles.charCounter,
              remainingChars < 20 ? styles.charCounterWarning : null
            ]}>
              {remainingChars} caractere rămase
            </Text>
          </View>

          {/* Conținut */}
          <View style={styles.inputContainer}>
            <Input
              label="Conținut *"
              placeholder="Introdu conținutul anunțului..."
              value={body}
              onChangeText={setBody}
              multiline
              numberOfLines={6}
              disabled={submitting}
              leftIcon={
                <Ionicons 
                  name="document-outline" 
                  size={20} 
                  color="#666" 
                  style={{ marginRight: 10, alignSelf: 'flex-start', marginTop: 10 }}
                />
              }
              inputStyle={[styles.inputText, styles.textArea]}
              labelStyle={styles.inputLabel}
              containerStyle={styles.inputWrapper}
            />
          </View>

          {/* Opțiune Pinned */}
          <View style={styles.switchContainer}>
            <View style={styles.switchInfo}>
              <Ionicons name="pin" size={20} color="#666600" />
              <View style={styles.switchTextContainer}>
                <Text style={styles.switchLabel}>Anunț important (pinned)</Text>
                <Text style={styles.switchDescription}>
                  Anunțurile importante apar primele în listă
                </Text>
              </View>
            </View>
            <Switch
              value={pinned}
              onValueChange={setPinned}
              disabled={submitting}
              trackColor={{ false: '#ccc', true: '#666600' }}
              thumbColor={pinned ? '#fff' : '#f4f3f4'}
            />
          </View>
        </Card>

        {/* Preview */}
        {(title.trim() || body.trim()) && (
          <Card containerStyle={styles.previewCard}>
            <Text style={styles.sectionTitle}>Previzualizare</Text>
            
            <View style={styles.previewContent}>
              {pinned && (
                <View style={styles.pinnedBadge}>
                  <Ionicons name="pin" size={14} color="#fff" />
                  <Text style={styles.pinnedText}>Important</Text>
                </View>
              )}
              
              {title.trim() && (
                <Text style={styles.previewTitle}>{title.trim()}</Text>
              )}
              
              {body.trim() && (
                <Text style={styles.previewBody}>{body.trim()}</Text>
              )}
              
              <Text style={styles.previewDate}>
                {new Date().toLocaleString('ro-RO', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          </Card>
        )}

        {/* Butoane */}
        <View style={styles.buttonContainer}>
          <Button
            title="Anulează"
            type="outline"
            onPress={handleBack}
            disabled={submitting}
            buttonStyle={[styles.button, styles.cancelButton]}
            titleStyle={styles.cancelButtonText}
          />
          
          <Button
            title={submitting ? "Se creează..." : "Creează anunț"}
            onPress={handleSubmit}
            loading={submitting}
            disabled={submitting || !title.trim() || !body.trim()}
            buttonStyle={[styles.button, styles.submitButton]}
            titleStyle={styles.submitButtonText}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  formCard: {
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputWrapper: {
    paddingHorizontal: 0,
  },
  inputLabel: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCounter: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: -10,
    marginBottom: 10,
  },
  charCounterWarning: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginTop: 10,
  },
  switchInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  switchTextContainer: {
    marginLeft: 10,
    flex: 1,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  switchDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  previewCard: {
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#666600',
  },
  previewContent: {
    position: 'relative',
  },
  pinnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF9500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  pinnedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  previewBody: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
    marginBottom: 10,
  },
  previewDate: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 30,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderColor: '#666',
    borderWidth: 1,
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#666600',
    marginLeft: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});