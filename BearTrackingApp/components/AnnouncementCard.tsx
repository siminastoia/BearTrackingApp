import React from 'react';
import {
  View,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  Card,
} from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { Announcement } from '../types/announcement';
import { useAuth } from '../contexts/AuthContext';

interface AnnouncementCardProps {
  announcement: Announcement;
  onDelete?: (announcementId: string) => void;
  canDelete?: boolean;
}

export const AnnouncementCard: React.FC<AnnouncementCardProps> = ({
  announcement,
  onDelete,
  canDelete = false
}) => {
  const { user } = useAuth();

  const handleDelete = () => {
    Alert.alert(
      'Șterge anunțul?',
      'Această acțiune nu poate fi anulată.',
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Șterge',
          style: 'destructive',
          onPress: () => onDelete?.(announcement.id)
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      return diffInMinutes < 1 ? 'Acum' : `${diffInMinutes} min`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h`;
    } else if (diffInHours < 48) {
      return 'Ieri';
    } else {
      return date.toLocaleDateString('ro-RO', {
        day: 'numeric',
        month: 'short',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const isAuthor = user?.id === announcement.author_id;

  return (
    <Card containerStyle={[
      styles.card,
      announcement.pinned ? styles.pinnedCard : null
    ]}>
      {/* Header cu badge pinned și buton delete */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {announcement.pinned && (
            <View style={styles.pinnedBadge}>
              <Ionicons name="pin" size={12} color="#fff" />
              <Text style={styles.pinnedText}>Important</Text>
            </View>
          )}
        </View>
        
        {canDelete && isAuthor && (
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="trash-outline" size={18} color="#FF3B30" />
          </TouchableOpacity>
        )}
      </View>

      {/* Titlu */}
      <Text style={styles.title}>{announcement.title}</Text>

      {/* Conținut */}
      <Text style={styles.body}>{announcement.body}</Text>

      {/* Footer cu autor și dată */}
      <View style={styles.footer}>
        <View style={styles.authorInfo}>
          <Ionicons name="person-circle-outline" size={16} color="#666" />
          <Text style={styles.authorName}>{announcement.author_name}</Text>
        </View>
        
        <View style={styles.dateInfo}>
          <Ionicons name="time-outline" size={14} color="#999" />
          <Text style={styles.date}>{formatDate(announcement.published_at)}</Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#666600',
  },
  pinnedCard: {
    borderLeftColor: '#FF9500',
    backgroundColor: '#fffbf5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  headerLeft: {
    flex: 1,
  },
  pinnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF9500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  pinnedText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 3,
  },
  deleteButton: {
    padding: 4,
    borderRadius: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    lineHeight: 24,
  },
  body: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
    marginBottom: 15,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    marginLeft: 5,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
});