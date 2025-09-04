import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DateFilterType, DateUtils } from '../utils/dateUtils';

interface ReportDateFilterProps {
  selectedFilter: DateFilterType;
  onFilterChange: (filter: DateFilterType) => void;
  reportCount?: number;
  visible?: boolean;
}

export const ReportDateFilter: React.FC<ReportDateFilterProps> = ({
  selectedFilter,
  onFilterChange,
  reportCount = 0,
  visible = true
}) => {
  const filterOptions = DateUtils.getFilterOptions();

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name="calendar-outline" size={20} color="#999900" />
          <Text style={styles.title}>Filtrează rapoartele</Text>
        </View>
        <View style={styles.countContainer}>
          <Text style={styles.countText}>
            {reportCount} {reportCount === 1 ? 'raport' : 'rapoarte'}
          </Text>
        </View>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {filterOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.filterButton,
              selectedFilter === option.value && styles.filterButtonActive
            ]}
            onPress={() => onFilterChange(option.value)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.filterButtonText,
              selectedFilter === option.value && styles.filterButtonTextActive
            ]}>
              {option.label}
            </Text>
            {selectedFilter === option.value && (
              <Ionicons 
                name="checkmark-circle" 
                size={16} 
                color="#fff" 
                style={styles.checkIcon}
              />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e1e1',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  countContainer: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  filtersContainer: {
    flexGrow: 0,
  },
  filtersContent: {
    paddingRight: 16,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e1e1e1',
    minHeight: 36,
  },
  filterButtonActive: {
    backgroundColor: '#999900',
    borderColor: '#999900',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  checkIcon: {
    marginLeft: 6,
  },
});