import {
  Modal,
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  useColorScheme,
  ActivityIndicator,
} from 'react-native';
import { useEffect, useState } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Colors from '@/constants/Colors';
import {
  fetchNotifications,
  markAllAsRead,
  NotificationItem,
} from '@/services/notificationService';

// Type অনুযায়ী icon ও color
const TYPE_CONFIG: Record<string, { icon: string; color: string }> = {
  new_book:         { icon: 'book',        color: '#14C7A5' },
  due_reminder:     { icon: 'clock-o',     color: '#F59E0B' },
  request_approved: { icon: 'check',       color: '#12A972' },
  request_rejected: { icon: 'times',       color: '#E5484D' },
  overdue_alert:    { icon: 'exclamation', color: '#E5484D' },
};

// কতক্ষণ আগে — "2m ago", "3h ago" format
function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);

  if (mins  < 1)   return 'Just now';
  if (mins  < 60)  return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  return `${days}d ago`;
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function NotificationPopup({ visible, onClose }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading,       setLoading]       = useState(false);

  // Modal খুললে notifications load করো
  useEffect(() => {
    if (!visible) return;
    loadNotifications();
  }, [visible]);

  async function loadNotifications() {
    setLoading(true);
    try {
      const data = await fetchNotifications();
      setNotifications(data);
    } catch {
      // Error হলেও popup দেখাবে, শুধু খালি থাকবে
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllAsRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true }))
      );
    } catch {}
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[
            styles.panel,
            {
              backgroundColor: colors.surface,
              borderColor:     colors.border,
            },
          ]}
          onPress={() => {}}
        >
          {/* Header */}
          <View style={styles.panelHeader}>
            <View>
              <Text style={[styles.panelTitle, { color: colors.text }]}>
                Notifications
              </Text>
              {unreadCount > 0 && (
                <Text style={[styles.unreadText, { color: colors.textSecondary }]}>
                  {unreadCount} unread
                </Text>
              )}
            </View>
            <View style={styles.headerRight}>
              {unreadCount > 0 && (
                <Pressable onPress={handleMarkAllRead}>
                  <Text style={[styles.markAllText, { color: colors.primary }]}>
                    Mark all read
                  </Text>
                </Pressable>
              )}
              <Pressable
                onPress={onClose}
                style={[
                  styles.closeBtn,
                  { backgroundColor: colors.background },
                ]}
              >
                <FontAwesome
                  name="times"
                  size={14}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>

          {/* Loading */}
          {loading && (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          )}

          {/* Empty */}
          {!loading && notifications.length === 0 && (
            <View style={styles.emptyWrap}>
              <FontAwesome name="bell-o" size={36} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No notifications yet
              </Text>
            </View>
          )}

          {/* List */}
          {!loading && notifications.length > 0 && (
            <FlatList
              data={notifications}
              keyExtractor={(item) => item.id}
              scrollEnabled={notifications.length > 3}
              style={{ maxHeight: 360 }}
              renderItem={({ item }) => {
                const cfg = TYPE_CONFIG[item.type] ?? TYPE_CONFIG.new_book;
                return (
                  <View
                    style={[
                      styles.notifRow,
                      {
                        borderBottomColor: colors.border,
                        backgroundColor:
                          item.isRead ? 'transparent' : colors.primary + '08',
                      },
                    ]}
                  >
                    {/* Unread dot */}
                    {!item.isRead && (
                      <View
                        style={[
                          styles.unreadDot,
                          { backgroundColor: colors.primary },
                        ]}
                      />
                    )}

                    {/* Icon */}
                    <View
                      style={[
                        styles.notifIcon,
                        { backgroundColor: cfg.color + '20' },
                      ]}
                    >
                      <FontAwesome
                        name={cfg.icon as any}
                        size={14}
                        color={cfg.color}
                      />
                    </View>

                    {/* Text */}
                    <View style={styles.notifText}>
                      <Text
                        style={[styles.notifTitle, { color: colors.text }]}
                      >
                        {item.title}
                      </Text>
                      <Text
                        style={[
                          styles.notifMsg,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {item.message}
                      </Text>
                      <Text
                        style={[
                          styles.notifTime,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {timeAgo(item.createdAt)}
                      </Text>
                    </View>
                  </View>
                );
              }}
            />
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex:              1,
    backgroundColor:   'rgba(0,0,0,0.45)',
    justifyContent:    'flex-start',
    alignItems:        'center',
    paddingTop:        100,
    paddingHorizontal: 20,
  },
  panel: {
    width:         '100%',
    borderRadius:  20,
    borderWidth:   1.5,
    overflow:      'hidden',
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius:  20,
    elevation:     10,
  },
  panelHeader: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'flex-start',
    padding:        18,
    paddingBottom:  14,
  },
  panelTitle:  { fontSize: 17, fontWeight: '800' },
  unreadText:  { fontSize: 12, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  markAllText: { fontSize: 12, fontWeight: '700' },
  closeBtn: {
    width:          28,
    height:         28,
    borderRadius:   8,
    alignItems:     'center',
    justifyContent: 'center',
  },
  loadingWrap: { padding: 32, alignItems: 'center' },
  emptyWrap: {
    alignItems:    'center',
    padding:       32,
    gap:           12,
  },
  emptyText: { fontSize: 14 },
  notifRow: {
    flexDirection:     'row',
    gap:               12,
    padding:           16,
    borderBottomWidth: 1,
    position:          'relative',
  },
  unreadDot: {
    position:     'absolute',
    left:         6,
    top:          '50%',
    width:        6,
    height:       6,
    borderRadius: 3,
  },
  notifIcon: {
    width:          38,
    height:         38,
    borderRadius:   11,
    alignItems:     'center',
    justifyContent: 'center',
    flexShrink:     0,
  },
  notifText:  { flex: 1 },
  notifTitle: { fontSize: 13, fontWeight: '700', marginBottom: 3 },
  notifMsg:   { fontSize: 12, lineHeight: 18 },
  notifTime:  { fontSize: 11, marginTop: 4 },
});