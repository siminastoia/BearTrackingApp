import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Header,
  Text,
  Card,
  ListItem,
  Button,
  Tab,
  TabView,
} from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReportContext } from '../contexts/ReportContext';
import { useRoleAccess } from '../hooks/useRoleAccess';
import { BearReport, BearReportWithUserInfo } from '../types/report';
import { LocationUtils } from '../utils/locationUtils';
import { ReportDateFilter } from '../components/ReportDateFilter';
import { DateFilterType, DateUtils } from '../utils/dateUtils';

interface ReportsScreenProps {
  onBack?: () => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDateFilter, setSelectedDateFilter] = useState<DateFilterType>('all');
  const [filteredUserReports, setFilteredUserReports] = useState<BearReport[]>([]);
  const [filteredAllReports, setFilteredAllReports] = useState<BearReportWithUserInfo[]>([]);
  
  const {
    userReports,
    allReports,
    loading,
    error,
    getUserReports,
    getAllReports,
    getAllReportsWithDateFilter,
    deleteBearReport,
    clearError,
  } = useReportContext();
  
  const { canViewOfficialReports } = useRoleAccess();

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    if (error) {
      Alert.alert('Eroare', error, [
        { text: 'OK', onPress: clearError }
      ]);
    }
  }, [error, clearError]);

  // Actualizează rapoartele filtrate când se schimbă datele sau filtrul
  useEffect(() => {
    applyDateFilter();
  }, [userReports, allReports, selectedDateFilter]);

  const loadReports = async () => {
    await getUserReports();
    if (canViewOfficialReports) {
      if (selectedDateFilter === 'all') {
        await getAllReports();
      } else {
        await getAllReportsWithDateFilter(selectedDateFilter);
      }
    }
  };

  const applyDateFilter = () => {
    // Filtrează rapoartele utilizatorului
    const filteredUser = DateUtils.filterReportsByDateRange(userReports, selectedDateFilter);
    setFilteredUserReports(filteredUser);

    // Filtrează toate rapoartele (pentru authority)
    const filteredAll = DateUtils.filterReportsByDateRange(allReports, selectedDateFilter);
    setFilteredAllReports(filteredAll);
  };

  const handleDateFilterChange = (newFilter: DateFilterType) => {
    setSelectedDateFilter(newFilter);
    // Reîncarcă rapoartele cu noul filtru pentru authority
    if (canViewOfficialReports && newFilter !== 'all') {
      getAllReportsWithDateFilter(newFilter);
    } else if (canViewOfficialReports && newFilter === 'all') {
      getAllReports();
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadReports();
    setRefreshing(false);
  };

  const handleDeleteReport = (reportId: string) => {
    Alert.alert(
      'Șterge raportul',
      'Sigur vrei să ștergi acest raport? Această acțiune nu poate fi anulată.',
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Șterge',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteBearReport(reportId);
            if (result.success) {
              Alert.alert('Succes', 'Raportul a fost șters cu succes!');
            } else {
              Alert.alert('Eroare', result.error || 'Nu s-a putut șterge raportul');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return DateUtils.formatRelativeDate(new Date(dateString));
  };

  const formatCoordinates = (latitude: number, longitude: number) => {
    return LocationUtils.formatCoordinates({ latitude, longitude });
  };

  const renderUserReport = (report: BearReport, index: number) => (
    <View key={report.id} style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <View style={styles.reportHeaderLeft}>
          <Ionicons name="location" size={20} color="#FF3B30" />
          <Text style={styles.reportTitle}>Raport #{index + 1}</Text>
        </View>
        <Text style={styles.reportDate}>{formatDate(report.report_time)}</Text>
      </View>

      <ListItem containerStyle={styles.reportItem}>
        <ListItem.Content>
          <ListItem.Title style={styles.itemTitle}>Locația</ListItem.Title>
          <ListItem.Subtitle style={styles.itemSubtitle}>
            {formatCoordinates(report.latitude, report.longitude)}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {report.observed_behavior && (
        <ListItem containerStyle={styles.reportItem}>
          <ListItem.Content>
            <ListItem.Title style={styles.itemTitle}>Comportament observat</ListItem.Title>
            <ListItem.Subtitle style={styles.itemSubtitle}>
              {report.observed_behavior}
            </ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      <View style={styles.reportActions}>
        <Button
          title="Șterge"
          onPress={() => handleDeleteReport(report.id)}
          buttonStyle={styles.deleteButton}
          titleStyle={styles.deleteButtonText}
          icon={{
            name: 'delete',
            type: 'material',
            size: 16,
            color: 'white',
          }}
        />
      </View>
    </View>
  );

  const renderAllReport = (report: BearReportWithUserInfo, index: number) => (
    <View key={report.id} style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <View style={styles.reportHeaderLeft}>
          <Ionicons name="location" size={20} color="#FF3B30" />
          <Text style={styles.reportTitle}>Raport #{index + 1}</Text>
        </View>
        <Text style={styles.reportDate}>{formatDate(report.report_time)}</Text>
      </View>

      <ListItem containerStyle={styles.reportItem}>
        <ListItem.Content>
          <ListItem.Title style={styles.itemTitle}>Utilizator</ListItem.Title>
          <ListItem.Subtitle style={styles.itemSubtitle}>
            {report.user_full_name}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      <ListItem containerStyle={styles.reportItem}>
        <ListItem.Content>
          <ListItem.Title style={styles.itemTitle}>Telefon</ListItem.Title>
          <ListItem.Subtitle style={styles.itemSubtitle}>
            {report.user_phone}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {report.user_blood_type && (
        <ListItem containerStyle={styles.reportItem}>
          <ListItem.Content>
            <ListItem.Title style={styles.itemTitle}>Grupa sanguină</ListItem.Title>
            <ListItem.Subtitle style={styles.itemSubtitle}>
              {report.user_blood_type}
            </ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      <ListItem containerStyle={styles.reportItem}>
        <ListItem.Content>
          <ListItem.Title style={styles.itemTitle}>Locația</ListItem.Title>
          <ListItem.Subtitle style={styles.itemSubtitle}>
            {formatCoordinates(report.latitude, report.longitude)}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {report.observed_behavior && (
        <ListItem containerStyle={styles.reportItem}>
          <ListItem.Content>
            <ListItem.Title style={styles.itemTitle}>Comportament observat</ListItem.Title>
            <ListItem.Subtitle style={styles.itemSubtitle}>
              {report.observed_behavior}
            </ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}
    </View>
  );

  const renderUserReportsTab = () => (
    <ScrollView
      style={styles.tabContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      {filteredUserReports.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyTitle}>Niciun raport</Text>
            <Text style={styles.emptySubtitle}>
              {selectedDateFilter === 'all' 
                ? 'Nu ai făcut încă niciun raport de observare a urșilor.'
                : `Nu ai rapoarte pentru perioada: ${DateUtils.getFilterLabel(selectedDateFilter)}.`
              }
            </Text>
          </View>
        </View>
      ) : (
        filteredUserReports.map((report, index) => renderUserReport(report, index))
      )}
    </ScrollView>
  );

  const renderAllReportsTab = () => (
    <ScrollView
      style={styles.tabContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      {filteredAllReports.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyTitle}>Niciun raport</Text>
            <Text style={styles.emptySubtitle}>
              {selectedDateFilter === 'all' 
                ? 'Nu există rapoarte de observare a urșilor în sistem.'
                : `Nu există rapoarte pentru perioada: ${DateUtils.getFilterLabel(selectedDateFilter)}.`
              }
            </Text>
          </View>
        </View>
      ) : (
        filteredAllReports.map((report, index) => renderAllReport(report, index))
      )}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      {onBack && (
        <Header
          centerComponent={{
            text: 'Rapoarte urși',
            style: { color: '#fff', fontSize: 20, fontWeight: 'bold' }
          }}
          leftComponent={{
            icon: 'arrow-back',
            color: '#fff',
            onPress: onBack
          }}
          backgroundColor="#FF3B30"
        />
      )}

      <Tab
        value={activeTab}
        onChange={setActiveTab}
        indicatorStyle={styles.tabIndicator}
        variant="primary"
      >
        <Tab.Item
          title="Rapoartele mele"
          titleStyle={[styles.tabTitle, activeTab === 0 && styles.activeTabTitle]}
          containerStyle={[styles.tabContainer, activeTab === 0 && styles.activeTabContainer]}
        />
        {canViewOfficialReports && (
          <Tab.Item
            title="Toate rapoartele"
            titleStyle={[styles.tabTitle, activeTab === 1 && styles.activeTabTitle]}
            containerStyle={[styles.tabContainer, activeTab === 1 && styles.activeTabContainer]}
          />
        )}
      </Tab>

      {/* Filtrul de date pentru rapoarte */}
      <ReportDateFilter
        selectedFilter={selectedDateFilter}
        onFilterChange={handleDateFilterChange}
        reportCount={activeTab === 0 ? filteredUserReports.length : filteredAllReports.length}
      />

      <View style={styles.tabViewContainer}>
        {activeTab === 0 && (
          <View style={styles.tabViewItem}>
            {renderUserReportsTab()}
          </View>
        )}
        {canViewOfficialReports && activeTab === 1 && (
          <View style={styles.tabViewItem}>
            {renderAllReportsTab()}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabIndicator: {
    backgroundColor: '#FF3B30',
    height: 3,
  },
  tabContainer: {
    backgroundColor: '#fff',
  },
  activeTabContainer: {
    backgroundColor: '#fff',
  },
  tabTitle: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabTitle: {
    color: '#FF3B30',
  },
  tabViewContainer: {
    flex: 1,
  },
  tabViewItem: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabContent: {
    flex: 1,
    padding: 15,
  },
  reportCard: {
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  reportHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  reportDate: {
    fontSize: 12,
    color: '#666',
  },
  reportItem: {
    paddingVertical: 8,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  reportActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 15,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyCard: {
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});