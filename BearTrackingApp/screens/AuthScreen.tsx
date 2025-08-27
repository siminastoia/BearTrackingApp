import React, { useState } from 'react';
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
} from 'react-native-elements';
import { useAuth } from '../contexts/AuthContext';

export const AuthScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const { signIn, signUp } = useAuth();

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Eroare', 'Vă rugăm să completați toate câmpurile');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Eroare', 'Parola trebuie să aibă cel puțin 6 caractere');
      return;
    }

    setLoading(true);
    try {
      const { error } = isSignUp 
        ? await signUp(email, password)
        : await signIn(email, password);

      if (error) {
        Alert.alert('Eroare', error.message);
      } else if (isSignUp) {
        Alert.alert(
          'Succes', 
          'Contul a fost creat! Verificați emailul pentru confirmare.',
          [{ text: 'OK', onPress: () => setIsSignUp(false) }]
        );
      }
    } catch (error) {
      Alert.alert('Eroare', 'A apărut o eroare neașteptată');
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        centerComponent={{
          text: 'Bear Tracking App',
          style: { color: '#fff', fontSize: 20, fontWeight: 'bold' }
        }}
        backgroundColor="#2089dc"
      />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text h3 style={styles.title}>
            {isSignUp ? 'Creează cont' : 'Autentificare'}
          </Text>

          <Input
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon={{ type: 'material', name: 'email' }}
            containerStyle={styles.inputContainer}
          />

          <Input
            placeholder="Parolă"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            leftIcon={{ type: 'material', name: 'lock' }}
            containerStyle={styles.inputContainer}
          />

          <Button
            title={isSignUp ? 'Creează cont' : 'Autentificare'}
            onPress={handleAuth}
            loading={loading}
            buttonStyle={styles.authButton}
            titleStyle={styles.authButtonText}
          />

          <Button
            title={isSignUp 
              ? 'Ai deja cont? Autentifică-te' 
              : 'Nu ai cont? Creează unul nou'
            }
            onPress={() => setIsSignUp(!isSignUp)}
            type="clear"
            titleStyle={styles.switchButtonText}
            containerStyle={styles.switchButtonContainer}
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
    shadowOffset: {
      width: 0,
      height: 2,
    },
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
    marginBottom: 10,
  },
  authButton: {
    backgroundColor: '#2089dc',
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 10,
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchButtonContainer: {
    marginTop: 20,
  },
  switchButtonText: {
    color: '#2089dc',
    fontSize: 14,
  },
});