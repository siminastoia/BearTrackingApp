import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import {
  Header,
  Text,
  Button,
  Card,
  Badge,
} from 'react-native-elements';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { AIResponseGenerator } from '../utils/aiResponseGenerator';
import { OpenAIService } from '../services/openAIService';
import { 
  PRESET_QUESTIONS, 
  AI_ASSISTANT_CONFIG, 
  SYSTEM_PROMPT_ONLINE,
  OFFLINE_RULES 
} from '../constants/aiAssistant';

interface AIAssistantScreenProps {
  onBack: () => void;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export const AIAssistantScreen: React.FC<AIAssistantScreenProps> = ({ onBack }) => {
  const { isOnline } = useNetworkStatus();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    addWelcomeMessage(isOnline);
  }, [isOnline]);

  useEffect(() => {
    if (messages.length === 0) {
      addWelcomeMessage(isOnline);
    }
  }, []);

  const addWelcomeMessage = (connected: boolean) => {
    const welcomeMessage: Message = {
      id: Date.now().toString(),
      text: connected 
        ? AI_ASSISTANT_CONFIG.onlineHeaderMessage
        : AI_ASSISTANT_CONFIG.offlineHeaderMessage,
      isUser: false,
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  };

  const addMessage = (text: string, isUser: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handlePresetQuestion = (question: string, answer: string) => {
    addMessage(question, true);
    setTimeout(() => {
      addMessage(answer, false);
    }, 500);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = inputText.trim();
    setInputText('');
    addMessage(userMessage, true);

    if (isOnline) {
      await handleOnlineQuery(userMessage);
    } else {
      handleOfflineQuery(userMessage);
    }
  };

  const handleOnlineQuery = async (query: string) => {
    setIsLoading(true);
    try {
      console.log('AIAssistant: Sending query to ChatGPT:', query);
      
      // Verifică dacă OpenAI este configurat
      if (!OpenAIService.isConfigured()) {
        console.warn('AIAssistant: OpenAI not configured, falling back to offline mode');
        const fallbackResponse = AIResponseGenerator.generateResponse(query);
        addMessage(`${fallbackResponse}\n\n⚠️ Notă: Funcționez în modul offline deoarece ChatGPT nu este configurat.`, false);
        setIsLoading(false);
        return;
      }

      // Încearcă să obții răspuns de la ChatGPT
      const result = await OpenAIService.askChatGPT(query);
      
      if (result.success && result.message) {
        console.log('AIAssistant: ChatGPT response received successfully');
        addMessage(result.message, false);
      } else {
        console.warn('AIAssistant: ChatGPT failed, using offline response:', result.error);
        // Fallback la răspunsul offline dacă ChatGPT nu funcționează
        const fallbackResponse = AIResponseGenerator.generateResponse(query);
        addMessage(`${fallbackResponse}\n\n⚠️ Notă: ChatGPT nu este disponibil momentan. Răspunsul este bazat pe informații prestabilite.`, false);
      }
    } catch (error) {
      console.error('AIAssistant: Error with online query:', error);
      // Fallback la răspunsul offline în caz de eroare
      const fallbackResponse = AIResponseGenerator.generateResponse(query);
      addMessage(`${fallbackResponse}\n\n⚠️ Notă: A apărut o eroare. Răspunsul este bazat pe informații prestabilite.\n\nIMPORTANT: În situații de urgență, sună 112!`, false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOfflineQuery = (query: string) => {
    const response = AIResponseGenerator.generateResponse(query);
    setTimeout(() => {
      addMessage(response, false);
    }, 800);
  };

  const call112 = () => {
    Alert.alert(
      "Apel de urgență",
      "Vrei să suni la 112?",
      [
        { text: "Anulează", style: "cancel" },
        { 
          text: "Sună", 
          onPress: () => {
            Linking.openURL('tel:112').catch(() => {
              Alert.alert("Eroare", "Nu s-a putut deschide aplicația de telefon");
            });
          }
        }
      ]
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        leftComponent={{
          icon: 'arrow-back',
          color: '#fff',
          onPress: onBack
        }}
        centerComponent={{
          text: 'Asistent întâlniri cu animale',
          style: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
        }}
        rightComponent={
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Badge
              value={isOnline ? 'ONLINE' : 'OFFLINE'}
              status={isOnline ? 'success' : 'warning'}
              textStyle={{ fontSize: 10 }}
            />
            {isOnline && (
              <Button
                title="Test"
                buttonStyle={{ backgroundColor: 'transparent', padding: 5 }}
                titleStyle={{ color: '#fff', fontSize: 12 }}
                onPress={async () => {
                  const testMessage = 'Test ChatGPT - funcționezi?';
                  addMessage(testMessage, true);
                  await handleOnlineQuery(testMessage);
                }}
              />
            )}
          </View>
        }
        backgroundColor="#666600"
      />

      <ScrollView style={styles.messagesContainer}>
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageContainer,
              message.isUser ? styles.userMessage : styles.assistantMessage
            ]}
          >
            <Text style={[
              styles.messageText,
              message.isUser ? styles.userMessageText : styles.assistantMessageText
            ]}>
              {message.text}
            </Text>
          </View>
        ))}

        {isLoading && (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Asistentul răspunde...</Text>
          </View>
        )}

        {!isOnline && (
          <View style={styles.presetQuestionsContainer}>
            <Text style={styles.presetQuestionsTitle}>Întrebări frecvente:</Text>
            {PRESET_QUESTIONS.map((item) => (
              <Button
                key={item.id}
                title={item.question}
                buttonStyle={styles.presetQuestionButton}
                titleStyle={styles.presetQuestionText}
                onPress={() => handlePresetQuestion(item.question, item.answer)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Scrie întrebarea ta aici..."
          multiline
          maxLength={500}
        />
        <Button
          title="Trimite"
          buttonStyle={styles.sendButton}
          onPress={handleSendMessage}
          disabled={!inputText.trim() || isLoading}
        />
      </View>

      <View style={styles.emergencyContainer}>
        <Button
          title="🚨 URGENȚĂ - Sună 112"
          buttonStyle={styles.emergencyButton}
          titleStyle={styles.emergencyButtonText}
          onPress={call112}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  messagesContainer: {
    flex: 1,
    padding: 10,
  },
  messageContainer: {
    marginVertical: 5,
    padding: 10,
    borderRadius: 10,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#666600',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#fff',
  },
  assistantMessageText: {
    color: '#333',
  },
  loadingContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 10,
    marginVertical: 5,
  },
  loadingText: {
    color: '#666',
    fontStyle: 'italic',
  },
  presetQuestionsContainer: {
    marginTop: 20,
    padding: 10,
  },
  presetQuestionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  presetQuestionButton: {
    backgroundColor: '#fff',
    borderColor: '#666600',
    borderWidth: 1,
    marginVertical: 5,
    borderRadius: 8,
  },
  presetQuestionText: {
    color: '#666600',
    fontSize: 14,
    textAlign: 'left',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#666600',
    borderRadius: 20,
    paddingHorizontal: 20,
  },
  emergencyContainer: {
    padding: 10,
    backgroundColor: '#fff',
  },
  emergencyButton: {
    backgroundColor: '#d32f2f',
    borderRadius: 25,
  },
  emergencyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});