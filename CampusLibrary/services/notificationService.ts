import { api } from './api';
import { API_CONFIG } from '@/constants/Config';

export interface NotificationItem {
  id:         string;
  type:       string;
  title:      string;
  message:    string;
  isRead:     boolean;
  createdAt:  string;
}

// সব notifications আনো
export async function fetchNotifications(): Promise<NotificationItem[]> {
  return api.get<NotificationItem[]>(API_CONFIG.ENDPOINTS.NOTIFICATIONS);
}

// একটা পড়া mark করো
export async function markAsRead(id: string): Promise<void> {
  return api.patch<void>(API_CONFIG.ENDPOINTS.NOTIF_READ(id), {});
}

// সব পড়া mark করো
export async function markAllAsRead(): Promise<void> {
  return api.patch<void>(
    `${API_CONFIG.ENDPOINTS.NOTIFICATIONS}read-all/`,
    {}
  );
}