import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
  TouchableOpacity,
  FlatList,
  Dimensions,
  TextInput,
} from 'react-native';
import {
  Header,
  Text,
  ListItem,
  Button,
  Tab,
  Badge,
} from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReportContext } from '../contexts/ReportContext';
import { useRoleAccess } from '../hooks/useRoleAccess';
import { BearReport, BearReportWithUserInfo, ReportStatus } from '../types/report';
import { LocationUtils } from '../utils/locationUtils';
import { ReportDateFilter } from '../components/ReportDateFilter';
import { ReportStatusDropdown } from '../components/ReportStatusDropdown';
import { DateFilterType, DateUtils } from '../utils/dateUtils';

interface ReportsScreenProps {
  onBack?: () => void;
}

const { width } = Dimensions.get('window');

export const ReportsScreen: React.FC<ReportsScreenProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDateFilter, setSelectedDateFilter] = useState<DateFilterType>('all');
  const [filteredUserReports, setFilteredUserReports] = useState<BearReport[]>([]);
  const [filteredAllReports, setFilteredAllReports] = useState<BearReportWithUserInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  
  const {
    userReports,
    allReports,
    loading,
    error,
    getUserReports,
    getAllReports,
    getAllReportsWithDateFilter,
    updateReportStatus,
    deleteBearReport,
    clearError,
  } = useReportContext();
  
  // Toți utilizatorii pot vedea toate rapoartele acum
  const { userRole } = useRoleAccess();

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
    applyFilters();
  }, [userReports, allReports, selectedDateFilter, searchQuery]);

  // Toți utilizatorii au acces la toate rapoartele, nu mai este nevoie de resetare

  const loadReports = async () => {
    await getUserReports();
    // Toți utilizatorii pot vedea toate rapoartele
    if (selectedDateFilter === 'all') {
      await getAllReports();
    } else {
      await getAllReportsWithDateFilter(selectedDateFilter);
    }
  };

  const applyFilters = () => {
    // Filtrează rapoartele utilizatorului
    let filteredUser = DateUtils.filterReportsByDateRange(userReports, selectedDateFilter);
    
    // Aplică filtrul de căutare
    if (searchQuery.trim()) {
      filteredUser = filteredUser.filter(report => 
        report.observed_behavior?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        LocationUtils.formatCoordinates({ latitude: report.latitude, longitude: report.longitude })
          .toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredUserReports(filteredUser);

    // Filtrează toate rapoartele
    let filteredAll = DateUtils.filterReportsByDateRange(allReports, selectedDateFilter);
    
    if (searchQuery.trim()) {
      filteredAll = filteredAll.filter(report => {
        // Căutare comună pentru toți utilizatorii
        const commonSearch = 
          report.observed_behavior?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          LocationUtils.formatCoordinates({ latitude: report.latitude, longitude: report.longitude })
            .toLowerCase().includes(searchQuery.toLowerCase());
        
        // Căutare după informații personale doar pentru authority users
        const personalSearch = userRole === 'authority' ? (
          report.user_full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          report.user_phone?.toLowerCase().includes(searchQuery.toLowerCase())
        ) : false;
        
        return commonSearch || personalSearch;
      });
    }
    
    setFilteredAllReports(filteredAll);
  };

  const handleDateFilterChange = (newFilter: DateFilterType) => {
    setSelectedDateFilter(newFilter);
    // Reîncarcă rapoartele cu noul filtru pentru toți utilizatorii
    if (newFilter !== 'all') {
      getAllReportsWithDateFilter(newFilter);
    } else {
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

  const handleStatusChange = async (reportId: string, newStatus: ReportStatus): Promise<boolean> => {
    const result = await updateReportStatus(reportId, newStatus);
    return result.success;
  };

  const formatDate = (dateString: string) => {
    return DateUtils.formatRelativeDate(new Date(dateString));
  };

  const formatCoordinates = (latitude: number, longitude: number) => {
    return LocationUtils.formatCoordinates({ latitude, longitude });
  };

  const getBehaviorColor = (behavior?: string) => {
    if (!behavior) return '#666';
    const lowerBehavior = behavior.toLowerCase();
    if (lowerBehavior.includes('agresiv')) return '#FF0000';
    if (lowerBehavior.includes('cu pui')) return '#666600';
    if (lowerBehavior.includes('căutare') || lowerBehavior.includes('hrană')) return '#FF9500';
    if (lowerBehavior.includes('calm')) return '#34C759';
    return '#666';
  };

  const getBehaviorIcon = (behavior?: string) => {
    if (!behavior) return 'help-circle';
    const lowerBehavior = behavior.toLowerCase();
    if (lowerBehavior.includes('agresiv')) return 'warning';
    if (lowerBehavior.includes('cu pui')) return 'heart';
    if (lowerBehavior.includes('căutare') || lowerBehavior.includes('hrană')) return 'restaurant';
    if (lowerBehavior.includes('calm')) return 'checkmark-circle';
    return 'information-circle';
  };

  const renderUserReportCard = (report: BearReport, index: number) => {
    if (!report) return null;
    
    return (
    <View style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <View style={styles.reportHeaderLeft}>
          <Ionicons name="location" size={20} color="#666600" />
          <Text style={styles.reportTitle}>Raport #{index + 1}</Text>
          {report.observed_behavior && (
            <Badge
              value={report.observed_behavior}
              badgeStyle={[styles.behaviorBadge, { backgroundColor: getBehaviorColor(report.observed_behavior) }]}
              textStyle={styles.behaviorBadgeText}
            />
          )}
        </View>
        <Text style={styles.reportDate}>{formatDate(report.report_time)}</Text>
      </View>

      <ListItem key={`user-location-${report.id}`} containerStyle={styles.reportItem}>
        <Ionicons name="location-outline" size={16} color="#666" />
        <ListItem.Content>
          <ListItem.Title style={styles.itemTitle}>Locația</ListItem.Title>
          <ListItem.Subtitle style={styles.itemSubtitle}>
            {formatCoordinates(report.latitude, report.longitude)}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {report.observed_behavior && (
        <ListItem key={`user-behavior-${report.id}`} containerStyle={styles.reportItem}>
          <Ionicons name={getBehaviorIcon(report.observed_behavior)} size={16} color={getBehaviorColor(report.observed_behavior)} />
          <ListItem.Content>
            <ListItem.Title style={styles.itemTitle}>Comportament observat</ListItem.Title>
            <ListItem.Subtitle style={[styles.itemSubtitle, { color: getBehaviorColor(report.observed_behavior) }]}>
              {report.observed_behavior}
            </ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      <ListItem key={`user-time-${report.id}`} containerStyle={styles.reportItem}>
        <Ionicons name="time-outline" size={16} color="#666" />
        <ListItem.Content>
          <ListItem.Title style={styles.itemTitle}>Data raportului</ListItem.Title>
          <ListItem.Subtitle style={styles.itemSubtitle}>
            {new Date(report.report_time).toLocaleString('ro-RO')}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {/* Status dropdown - doar pentru utilizatori cu rol authority */}
      {userRole === 'authority' && (
        <ListItem key={`user-status-${report.id}`} containerStyle={styles.reportItem}>
          <Ionicons name="flag-outline" size={16} color="#666" />
          <ListItem.Content>
            <ListItem.Title style={styles.itemTitle}>Status</ListItem.Title>
            <View style={styles.statusDropdownContainer}>
              <ReportStatusDropdown
                currentStatus={report.status}
                reportId={report.id}
                onStatusChange={handleStatusChange}
                disabled={false}
              />
            </View>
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
  };

  const renderUserReportListItem = (report: BearReport, index: number) => {
    if (!report) return null;
    
    return (
    <TouchableOpacity key={report.id} style={styles.listItem}>
      <View style={styles.listItemLeft}>
        <View style={styles.listItemHeader}>
          <Text style={styles.listItemTitle}>Raport #{index + 1}</Text>
          <Text style={styles.listItemDate}>{formatDate(report.report_time)}</Text>
        </View>
        <Text style={styles.listItemLocation}>
          📍 {formatCoordinates(report.latitude, report.longitude)}
        </Text>
        {report.observed_behavior && (
          <View style={styles.listItemBehavior}>
            <Ionicons 
              name={getBehaviorIcon(report.observed_behavior)} 
              size={14} 
              color={getBehaviorColor(report.observed_behavior)} 
            />
            <Text style={[styles.listItemBehaviorText, { color: getBehaviorColor(report.observed_behavior) }]}>
              {report.observed_behavior}
            </Text>
          </View>
        )}
        {/* Status pentru authority users */}
        {userRole === 'authority' && (
          <View style={styles.listItemStatus}>
            <ReportStatusDropdown
              currentStatus={report.status}
              reportId={report.id}
              onStatusChange={handleStatusChange}
              disabled={false}
            />
          </View>
        )}
      </View>
      <TouchableOpacity
        style={styles.listItemAction}
        onPress={() => handleDeleteReport(report.id)}
      >
        <Ionicons name="trash-outline" size={20} color="#666600" />
      </TouchableOpacity>
    </TouchableOpacity>
    );
  };

  const renderAllReportCard = (report: BearReportWithUserInfo, index: number) => {
    if (!report) return null;
    
    return (
    <View style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <View style={styles.reportHeaderLeft}>
          <Ionicons name="location" size={20} color="#666600" />
          <Text style={styles.reportTitle}>Raport #{index + 1}</Text>
          {report.observed_behavior && (
            <Badge
              value={report.observed_behavior}
              badgeStyle={[styles.behaviorBadge, { backgroundColor: getBehaviorColor(report.observed_behavior) }]}
              textStyle={styles.behaviorBadgeText}
            />
          )}
        </View>
        <Text style={styles.reportDate}>{formatDate(report.report_time)}</Text>
      </View>

      {/* Afișăm informațiile utilizatorului doar pentru authority users */}
      {userRole === 'authority' && (
        <>
          <ListItem key={`all-user-${report.id}`} containerStyle={styles.reportItem}>
            <Ionicons name="person-outline" size={16} color="#666" />
            <ListItem.Content>
              <ListItem.Title style={styles.itemTitle}>Utilizator</ListItem.Title>
              <ListItem.Subtitle style={styles.itemSubtitle}>
                {report.user_full_name}
              </ListItem.Subtitle>
            </ListItem.Content>
          </ListItem>

          <ListItem key={`all-phone-${report.id}`} containerStyle={styles.reportItem}>
            <Ionicons name="call-outline" size={16} color="#666" />
            <ListItem.Content>
              <ListItem.Title style={styles.itemTitle}>Telefon</ListItem.Title>
              <ListItem.Subtitle style={styles.itemSubtitle}>
                {report.user_phone}
              </ListItem.Subtitle>
            </ListItem.Content>
          </ListItem>

          {report.user_blood_type && (
            <ListItem key={`all-blood-${report.id}`} containerStyle={styles.reportItem}>
              <Ionicons name="medical-outline" size={16} color="#666" />
              <ListItem.Content>
                <ListItem.Title style={styles.itemTitle}>Grupa sanguină</ListItem.Title>
                <ListItem.Subtitle style={styles.itemSubtitle}>
                  {report.user_blood_type}
                </ListItem.Subtitle>
              </ListItem.Content>
            </ListItem>
          )}
        </>
      )}

      <ListItem key={`all-location-${report.id}`} containerStyle={styles.reportItem}>
        <Ionicons name="location-outline" size={16} color="#666" />
        <ListItem.Content>
          <ListItem.Title style={styles.itemTitle}>Locația</ListItem.Title>
          <ListItem.Subtitle style={styles.itemSubtitle}>
            {formatCoordinates(report.latitude, report.longitude)}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {report.observed_behavior && (
        <ListItem key={`all-behavior-${report.id}`} containerStyle={styles.reportItem}>
          <Ionicons name={getBehaviorIcon(report.observed_behavior)} size={16} color={getBehaviorColor(report.observed_behavior)} />
          <ListItem.Content>
            <ListItem.Title style={styles.itemTitle}>Comportament observat</ListItem.Title>
            <ListItem.Subtitle style={[styles.itemSubtitle, { color: getBehaviorColor(report.observed_behavior) }]}>
              {report.observed_behavior}
            </ListItem.Subtitle>
          </ListItem.Content>
        </ListItem>
      )}

      <ListItem key={`all-time-${report.id}`} containerStyle={styles.reportItem}>
        <Ionicons name="time-outline" size={16} color="#666" />
        <ListItem.Content>
          <ListItem.Title style={styles.itemTitle}>Data raportului</ListItem.Title>
          <ListItem.Subtitle style={styles.itemSubtitle}>
            {new Date(report.report_time).toLocaleString('ro-RO')}
          </ListItem.Subtitle>
        </ListItem.Content>
      </ListItem>

      {/* Status dropdown - doar pentru utilizatori cu rol authority */}
      {userRole === 'authority' && (
        <ListItem key={`all-status-${report.id}`} containerStyle={styles.reportItem}>
          <Ionicons name="flag-outline" size={16} color="#666" />
          <ListItem.Content>
            <ListItem.Title style={styles.itemTitle}>Status</ListItem.Title>
            <View style={styles.statusDropdownContainer}>
              <ReportStatusDropdown
                currentStatus={report.status}
                reportId={report.id}
                onStatusChange={handleStatusChange}
                disabled={false}
              />
            </View>
          </ListItem.Content>
        </ListItem>
      )}
    </View>
    );
  };

  const renderAllReportListItem = (report: BearReportWithUserInfo, index: number) => {
    if (!report) return null;
    
    return (
    <TouchableOpacity key={report.id} style={styles.listItem}>
      <View style={styles.listItemLeft}>
        <View style={styles.listItemHeader}>
          <Text style={styles.listItemTitle}>Raport #{index + 1}</Text>
          <Text style={styles.listItemDate}>{formatDate(report.report_time)}</Text>
        </View>
        {/* Afișăm informațiile utilizatorului doar pentru authority users */}
        {userRole === 'authority' && (
          <Text style={styles.listItemUser}>
            👤 {report.user_full_name} • 📞 {report.user_phone}
          </Text>
        )}
        <Text style={styles.listItemLocation}>
          📍 {formatCoordinates(report.latitude, report.longitude)}
        </Text>
        {report.observed_behavior && (
          <View style={styles.listItemBehavior}>
            <Ionicons 
              name={getBehaviorIcon(report.observed_behavior)} 
              size={14} 
              color={getBehaviorColor(report.observed_behavior)} 
            />
            <Text style={[styles.listItemBehaviorText, { color: getBehaviorColor(report.observed_behavior) }]}>
              {report.observed_behavior}
            </Text>
          </View>
        )}
        {/* Status pentru authority users */}
        {userRole === 'authority' && (
          <View style={styles.listItemStatus}>
            <ReportStatusDropdown
              currentStatus={report.status}
              reportId={report.id}
              onStatusChange={handleStatusChange}
              disabled={false}
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
    );
  };

  const renderUserReportsTab = () => {
    const reports = filteredUserReports || [];
    
    if (reports.length === 0) {
      return (
        <ScrollView
          style={styles.tabContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          <View style={styles.emptyCard}>
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={64} color="#ccc" />
              <Text style={styles.emptyTitle}>Niciun raport</Text>
              <Text style={styles.emptySubtitle}>
                {selectedDateFilter === 'all' && !searchQuery.trim()
                  ? 'Nu ai făcut încă niciun raport de observare a urșilor.'
                  : searchQuery.trim()
                  ? `Nu s-au găsit rapoarte pentru "${searchQuery}".`
                  : `Nu ai rapoarte pentru perioada: ${DateUtils.getFilterLabel(selectedDateFilter)}.`
                }
              </Text>
            </View>
          </View>
        </ScrollView>
      );
    }

    if (viewMode === 'list') {
      return (
        <FlatList
          data={reports.filter(report => report)}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => renderUserReportListItem(item, index)}
          style={styles.tabContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      );
    }

    return (
      <ScrollView
        style={styles.tabContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {reports.filter(report => report).map((report, index) => (
          <View key={report.id}>
            {renderUserReportCard(report, index)}
          </View>
        ))}
      </ScrollView>
    );
  };

  const renderAllReportsTab = () => {
    const reports = filteredAllReports || [];
    
    if (reports.length === 0) {
      return (
        <ScrollView
          style={styles.tabContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          <View style={styles.emptyCard}>
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={64} color="#ccc" />
              <Text style={styles.emptyTitle}>Niciun raport</Text>
              <Text style={styles.emptySubtitle}>
                {selectedDateFilter === 'all' && !searchQuery.trim()
                  ? 'Nu există rapoarte de observare a urșilor în sistem.'
                  : searchQuery.trim()
                  ? `Nu s-au găsit rapoarte pentru "${searchQuery}".`
                  : `Nu există rapoarte pentru perioada: ${DateUtils.getFilterLabel(selectedDateFilter)}.`
                }
              </Text>
            </View>
          </View>
        </ScrollView>
      );
    }

    if (viewMode === 'list') {
      return (
        <FlatList
          data={reports.filter(report => report)}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => renderAllReportListItem(item, index)}
          style={styles.tabContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      );
    }

    return (
      <ScrollView
        style={styles.tabContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {reports.filter(report => report).map((report, index) => (
          <View key={report.id}>
            {renderAllReportCard(report, index)}
          </View>
        ))}
      </ScrollView>
    );
  };

  const currentReports = activeTab === 0 ? filteredUserReports : filteredAllReports;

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
          rightComponent={{
            icon: viewMode === 'card' ? 'view-list' : 'view-module',
            color: '#fff',
            onPress: () => setViewMode(viewMode === 'card' ? 'list' : 'card')
          }}
          backgroundColor="#666600"
        />
      )}

      <Tab
        value={activeTab}
        onChange={setActiveTab}
        indicatorStyle={styles.tabIndicator}
        variant="primary"
      >
        <Tab.Item
          key="user-reports"
          title={`Rapoartele mele (${filteredUserReports.length})`}
          titleStyle={[styles.tabTitle, activeTab === 0 && styles.activeTabTitle]}
          containerStyle={[styles.tabContainer, activeTab === 0 && styles.activeTabContainer]}
        />
        <Tab.Item
          key="all-reports"
          title={`Toate rapoartele (${filteredAllReports.length})`}
          titleStyle={[styles.tabTitle, activeTab === 1 && styles.activeTabTitle]}
          containerStyle={[styles.tabContainer, activeTab === 1 && styles.activeTabContainer]}
        />
      </Tab>

      {/* Search Bar - Ascuns */}
      {/* <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Caută rapoarte..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View> */}

      {/* Filtrul de date pentru rapoarte */}
      <ReportDateFilter
        selectedFilter={selectedDateFilter}
        onFilterChange={handleDateFilterChange}
        reportCount={currentReports.length}
      />

      <View style={styles.tabViewContainer}>
        {activeTab === 0 ? (
          <View style={styles.tabViewItem}>
            {renderUserReportsTab()}
          </View>
        ) : activeTab === 1 ? (
          <View style={styles.tabViewItem}>
            {renderAllReportsTab()}
          </View>
        ) : (
          <View style={styles.tabViewItem}>
            {renderUserReportsTab()}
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
    backgroundColor: '#666600',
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
    fontSize: 12,
    fontWeight: '600',
  },
  activeTabTitle: {
    color: '#666600',
  },
  searchContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  searchInput: {
    backgroundColor: '#f8f8f8',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 14,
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
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  reportHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap',
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
    marginRight: 10,
  },
  reportDate: {
    fontSize: 12,
    color: '#666',
    marginLeft: 10,
  },
  behaviorBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 5,
  },
  behaviorBadgeText: {
    fontSize: 10,
    fontWeight: '600',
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
    backgroundColor: '#666600',
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  listItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  listItemLeft: {
    flex: 1,
  },
  listItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  listItemTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  listItemDate: {
    fontSize: 12,
    color: '#666',
  },
  listItemUser: {
    fontSize: 12,
    color: '#666',
    marginBottom: 3,
  },
  listItemLocation: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  listItemBehavior: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItemBehaviorText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  listItemAction: {
    padding: 10,
  },
  listItemStatus: {
    marginTop: 8,
    alignItems: 'flex-start',
  },
  statusDropdownContainer: {
    marginTop: 5,
    alignItems: 'flex-start',
  },
  emptyCard: {
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    backgroundColor: '#fff',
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