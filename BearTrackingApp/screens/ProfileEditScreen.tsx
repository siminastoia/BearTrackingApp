import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  Input,
  Button,
  Text,

  Header,
  ButtonGroup,
} from 'react-native-elements';
import { useProfile } from '../contexts/ProfileContext';
import { ProfileFormData, BloodType, BLOOD_TYPES, RequestAuthority, REQUEST_AUTHORITY_OPTIONS, REQUEST_AUTHORITY_LABELS } from '../types/profile';
import { ValidationUtils } from '../utils/validation';

interface ProfileEditScreenProps {
  onBack: () => void;
}

export const ProfileEditScreen: React.FC<ProfileEditScreenProps> = ({ onBack }) => {
  const { profile, updateProfile, userRole } = useProfile();
  const [formData, setFormData] = useState<ProfileFormData>({
    full_name: '',
    phone: '',
    blood_type: 'A+',
    emergency_contact: '',
    request_authority: 'Nu',
  });
  const [loading, setLoading] = useState(false);
  const [selectedBloodTypeIndex, setSelectedBloodTypeIndex] = useState(0);
  const [selectedRequestAuthorityIndex, setSelectedRequestAuthorityIndex] = useState(0);

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name,
        phone: profile.phone,
        blood_type: profile.blood_type,
        emergency_contact: profile.emergency_contact,
        request_authority: profile.request_authority || 'Nu',
      });
      
      const bloodTypeIndex = BLOOD_TYPES.indexOf(profile.blood_type);
      setSelectedBloodTypeIndex(bloodTypeIndex >= 0 ? bloodTypeIndex : 0);
      
      const requestAuthorityIndex = REQUEST_AUTHORITY_OPTIONS.indexOf(profile.request_authority || 'Nu');
      setSelectedRequestAuthorityIndex(requestAuthorityIndex >= 0 ? requestAuthorityIndex : 0);
    }
  }, [profile]);

  const handleInputChange = (field: keyof ProfileFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleBloodTypeChange = (selectedIndex: number) => {
    setSelectedBloodTypeIndex(selectedIndex);
    setFormData(prev => ({
      ...prev,
      blood_type: BLOOD_TYPES[selectedIndex],
    }));
  };

  const handleRequestAuthorityChange = (selectedIndex: number) => {
    setSelectedRequestAuthorityIndex(selectedIndex);
    setFormData(prev => ({
      ...prev,
      request_authority: REQUEST_AUTHORITY_OPTIONS[selectedIndex],
    }));
  };

  const validateForm = (): boolean => {
    const validations = [
      ValidationUtils.validateFullName(formData.full_name),
      ValidationUtils.validatePhoneNumber(formData.phone),
      ValidationUtils.validateEmergencyContact(formData.emergency_contact),
      ValidationUtils.validateRequestAuthority(formData.request_authority || 'Nu'),
    ];

    // Only validate blood type for non-authority users
    if (userRole !== 'authority') {
      validations.push(ValidationUtils.validateBloodType(formData.blood_type));
    }

    for (const validation of validations) {
      if (!validation.isValid) {
        Alert.alert('Eroare de validare', validation.error);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      console.log('ProfileEditScreen: Submitting profile update with data:', JSON.stringify(formData));
      
      const result = await updateProfile(formData);
      console.log('ProfileEditScreen: Update result:', JSON.stringify(result));
      
      if (result.success) {
        console.log('ProfileEditScreen: Update successful');
        Alert.alert(
          'Succes',
          'Profilul a fost actualizat cu succes!',
          [{ text: 'OK', onPress: onBack }]
        );
      } else {
        console.log('ProfileEditScreen: Update failed with error:', result.error);
        Alert.alert(
          'Eroare', 
          result.error || 'A apărut o eroare la actualizarea profilului',
          [
            { 
              text: 'Încearcă din nou', 
              onPress: () => console.log('Retry pressed') 
            },
            { 
              text: 'Anulează', 
              style: 'cancel', 
              onPress: onBack 
            }
          ]
        );
      }
    } catch (error) {
      console.error('ProfileEditScreen: Unexpected error during profile update:', error);
      Alert.alert(
        'Eroare', 
        'A apărut o eroare neașteptată',
        [
          { 
            text: 'Încearcă din nou', 
            onPress: () => console.log('Retry pressed') 
          },
          { 
            text: 'Anulează', 
            style: 'cancel', 
            onPress: onBack 
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Anulare modificări',
      'Sigur vrei să anulezi modificările?',
      [
        { text: 'Nu', style: 'cancel' },
        { text: 'Da', style: 'destructive', onPress: onBack },
      ]
    );
  };

  // Împărțim grupele sanguine în două rânduri pentru o afișare mai bună
  const bloodTypeButtons1 = BLOOD_TYPES.slice(0, 4);
  const bloodTypeButtons2 = BLOOD_TYPES.slice(4, 8);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        centerComponent={{
          text: 'Editează profilul',
          style: { color: '#fff', fontSize: 20, fontWeight: 'bold' }
        }}
        leftComponent={{
          icon: 'arrow-back',
          color: '#fff',
          onPress: handleCancel
        }}
        backgroundColor="#666600"
      />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text h4 style={styles.title}>
            Actualizează informațiile
          </Text>

          <Input
            placeholder="Nume complet (ex: Ion Popescu)"
            value={formData.full_name}
            onChangeText={(value) => handleInputChange('full_name', value)}
            leftIcon={{ type: 'material', name: 'person' }}
            containerStyle={styles.inputContainer}
            autoCapitalize="words"
          />

          <Input
            placeholder="Număr de telefon (ex: 0712345678)"
            value={formData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
            keyboardType="phone-pad"
            leftIcon={{ type: 'material', name: 'phone' }}
            containerStyle={styles.inputContainer}
          />

          {/* Hide blood group field for authority users */}
          {userRole !== 'authority' && (
            <>
              <Text style={styles.bloodTypeLabel}>Grupa sanguină:</Text>
              <View style={styles.bloodTypeContainer}>
                <ButtonGroup
                  buttons={bloodTypeButtons1}
                  selectedIndex={selectedBloodTypeIndex < 4 ? selectedBloodTypeIndex : -1}
                  onPress={(index) => handleBloodTypeChange(index)}
                  containerStyle={styles.bloodTypeGroup}
                  selectedButtonStyle={styles.selectedBloodType}
                  textStyle={styles.bloodTypeText}
                />
                <ButtonGroup
                  buttons={bloodTypeButtons2}
                  selectedIndex={selectedBloodTypeIndex >= 4 ? selectedBloodTypeIndex - 4 : -1}
                  onPress={(index) => handleBloodTypeChange(index + 4)}
                  containerStyle={styles.bloodTypeGroup}
                  selectedButtonStyle={styles.selectedBloodType}
                  textStyle={styles.bloodTypeText}
                />
              </View>
            </>
          )}

          <Input
            placeholder="Persoană de contact (ex: Maria Popescu)"
            value={formData.emergency_contact}
            onChangeText={(value) => handleInputChange('emergency_contact', value)}
            leftIcon={{ type: 'material', name: 'contacts' }}
            containerStyle={styles.inputContainer}
            autoCapitalize="words"
          />

          <Text style={styles.requestAuthorityLabel}>Doriți să solicitați statutul de autoritate?</Text>
          <Text style={styles.requestAuthorityDescription}>
            Autoritățile pot crea rapoarte oficiale și au acces la funcții suplimentare.
          </Text>
          <View style={styles.requestAuthorityContainer}>
            <ButtonGroup
              buttons={REQUEST_AUTHORITY_OPTIONS.map(option => REQUEST_AUTHORITY_LABELS[option])}
              selectedIndex={selectedRequestAuthorityIndex}
              onPress={handleRequestAuthorityChange}
              containerStyle={styles.requestAuthorityGroup}
              selectedButtonStyle={styles.selectedRequestAuthority}
              textStyle={styles.requestAuthorityText}
            />
          </View>

          <View style={styles.buttonContainer}>
            <Button
              title="Salvează modificările"
              onPress={handleSubmit}
              loading={loading}
              buttonStyle={styles.submitButton}
              titleStyle={styles.submitButtonText}
              icon={{
                name: 'save',
                type: 'material',
                size: 20,
                color: 'white',
              }}
            />

            <Button
              title="Anulează"
              onPress={handleCancel}
              type="outline"
              buttonStyle={styles.cancelButton}
              titleStyle={styles.cancelButtonText}
              containerStyle={styles.cancelButtonContainer}
            />
          </View>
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
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  inputContainer: {
    marginBottom: 15,
  },
  bloodTypeLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    marginLeft: 10,
  },
  bloodTypeContainer: {
    marginBottom: 20,
  },
  bloodTypeGroup: {
    marginBottom: 5,
    borderRadius: 8,
  },
  selectedBloodType: {
    backgroundColor: '#666600',
  },
  bloodTypeText: {
    fontSize: 14,
  },
  requestAuthorityLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    marginLeft: 10,
  },
  requestAuthorityDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    marginLeft: 10,
    lineHeight: 18,
  },
  requestAuthorityContainer: {
    marginBottom: 20,
  },
  requestAuthorityGroup: {
    borderRadius: 8,
  },
  selectedRequestAuthority: {
    backgroundColor: '#666600',
  },
  requestAuthorityText: {
    fontSize: 14,
  },
  buttonContainer: {
    marginTop: 10,
  },
  submitButton: {
    backgroundColor: '#666600',
    borderRadius: 8,
    paddingVertical: 12,
    marginBottom: 10,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  cancelButton: {
    borderColor: '#666',
    borderRadius: 8,
    paddingVertical: 12,
  },
  cancelButtonContainer: {
    marginTop: 5,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
});