import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Text, ListItem } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { 
  ReportStatus, 
  REPORT_STATUSES, 
  REPORT_STATUS_LABELS, 
  REPORT_STATUS_COLORS,
  REPORT_STATUS_ICONS 
} from '../types/report';

interface ReportStatusDropdownProps {
  currentStatus: ReportStatus;
  reportId: string;
  onStatusChange: (reportId: string, newStatus: ReportStatus) => Promise<boolean>;
  disabled?: boolean;
}

export const ReportStatusDropdown: React.FC<ReportStatusDropdownProps> = ({
  currentStatus,
  reportId,
  onStatusChange,
  disabled = false,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: ReportStatus) => {
    if (newStatus === currentStatus) {
      setIsModalVisible(false);
      return;
    }

    setIsUpdating(true);
    setIsModalVisible(false);

    try {
      const success = await onStatusChange(reportId, newStatus);
      
      if (success) {
        Alert.alert(
          'Succes',
          `Statusul raportului a fost actualizat la "${REPORT_STATUS_LABELS[newStatus]}".`
        );
      } else {
        Alert.alert(
          'Eroare',
          'Nu s-a putut actualiza statusul raportului. Încercați din nou.'
        );
      }
    } catch (error) {
      console.error('Error updating report status:', error);
      Alert.alert(
        'Eroare',
        'A apărut o eroare neașteptată. Încercați din nou.'
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const getCurrentStatusInfo = () => {
    return {
      label: REPORT_STATUS_LABELS[currentStatus],
      color: REPORT_STATUS_COLORS[currentStatus],
      icon: REPORT_STATUS_ICONS[currentStatus],
    };
  };

  const currentStatusInfo = getCurrentStatusInfo();

  if (disabled) {
    // Pentru utilizatorii non-autoritate, afișăm doar statusul fără dropdown
    return (
      <View style={styles.statusContainer}>
        <Ionicons 
          name={currentStatusInfo.icon as any} 
          size={16} 
          color={currentStatusInfo.color} 
        />
        <Text style={[styles.statusText, { color: currentStatusInfo.color }]}>
          {currentStatusInfo.label}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.dropdownButton, { borderColor: currentStatusInfo.color }]}
        onPress={() => setIsModalVisible(true)}
        disabled={isUpdating}
      >
        <View style={styles.statusContainer}>
          <Ionicons 
            name={currentStatusInfo.icon as any} 
            size={16} 
            color={currentStatusInfo.color} 
          />
          <Text style={[styles.statusText, { color: currentStatusInfo.color }]}>
            {currentStatusInfo.label}
          </Text>
        </View>
        <Ionicons 
          name="chevron-down" 
          size={16} 
          color={isUpdating ? '#ccc' : '#666'} 
        />
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schimbă statusul</Text>
              <TouchableOpacity
                onPress={() => setIsModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            {REPORT_STATUSES.map((status) => {
              const statusInfo = {
                label: REPORT_STATUS_LABELS[status],
                color: REPORT_STATUS_COLORS[status],
                icon: REPORT_STATUS_ICONS[status],
              };
              
              const isSelected = status === currentStatus;
              
              return (
                <ListItem
                  key={status}
                  onPress={() => handleStatusChange(status)}
                  containerStyle={[
                    styles.statusOption,
                    isSelected && styles.selectedStatusOption
                  ]}
                >
                  <Ionicons 
                    name={statusInfo.icon as any} 
                    size={20} 
                    color={statusInfo.color} 
                  />
                  <ListItem.Content>
                    <ListItem.Title style={[
                      styles.statusOptionText,
                      { color: statusInfo.color },
                      isSelected && styles.selectedStatusText
                    ]}>
                      {statusInfo.label}
                    </ListItem.Title>
                  </ListItem.Content>
                  {isSelected && (
                    <Ionicons name="checkmark" size={20} color={statusInfo.color} />
                  )}
                </ListItem>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minWidth: 120,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#fff',
    minHeight: 36,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    minWidth: 280,
    maxWidth: 320,
    margin: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  statusOption: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedStatusOption: {
    backgroundColor: '#f8f9fa',
  },
  statusOptionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  selectedStatusText: {
    fontWeight: '600',
  },
});